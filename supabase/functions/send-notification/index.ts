import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.89.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

interface NotificationRequest {
  type: 'grade_update' | 'course_published' | 'attendance_alert' | 'course_completed' | 'badge_earned' | 'leaderboard_top' | 'event_reminder' | 'assignment_due' | 'quiz_available' | 'announcement' | 'fee_reminder' | 'link_code_generated';
  user_id?: string;
  user_email?: string;
  data: Record<string, any>;
  preferences?: {
    email?: boolean;
    push?: boolean;
  };
}

function escapeHtml(value: unknown): string {
  if (value === null || value === undefined) return '';
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

function sanitizeData(input: Record<string, any>): Record<string, any> {
  const out: Record<string, any> = {};
  for (const [key, value] of Object.entries(input || {})) {
    out[key] = typeof value === 'string' ? escapeHtml(value) : value;
  }
  return out;
}

const PRIVILEGED_TYPES = new Set([
  'grade_update',
  'attendance_alert',
  'course_published',
  'announcement',
  'fee_reminder',
  'link_code_generated',
]);

const jsonResponse = (body: unknown, status: number) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json", ...corsHeaders },
  });

const handler = async (req: Request): Promise<Response> => {
  // Handle CORS preflight requests
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const resendApiKey = Deno.env.get("RESEND_API_KEY");
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    // Authenticate the caller
    const authHeader = req.headers.get("Authorization");
    if (!authHeader) {
      return jsonResponse({ error: "Unauthorized" }, 401);
    }

    const authClient = createClient(supabaseUrl, Deno.env.get("SUPABASE_ANON_KEY")!, {
      global: { headers: { Authorization: authHeader } },
    });
    const { data: { user }, error: authError } = await authClient.auth.getUser();
    if (authError || !user) {
      return jsonResponse({ error: "Unauthorized" }, 401);
    }

    const { data: roleRows } = await supabase
      .from("user_roles")
      .select("role")
      .eq("user_id", user.id);
    const roles = (roleRows || []).map((r: { role: string }) => r.role);
    const isStaff = roles.includes("admin") || roles.includes("teacher");

    const body: NotificationRequest = await req.json();
    const { type, preferences } = body;
    const rawData = body.data || {};
    let { user_id, user_email } = body;

    // Only staff may notify other users or arbitrary email addresses
    if (!isStaff) {
      if ((user_id && user_id !== user.id) || (user_email && user_email !== user.email)) {
        return jsonResponse({ error: "Cannot send notifications for other users" }, 403);
      }
      if (PRIVILEGED_TYPES.has(type)) {
        return jsonResponse({ error: "Insufficient permissions" }, 403);
      }
      user_id = user.id;
      user_email = user.email ?? undefined;
    }

    const data = sanitizeData(rawData);

    console.log(`Processing ${type} notification`, { user_id, data, preferences });

    // Check if email notifications are enabled (default to true if not specified)
    const emailEnabled = preferences?.email !== false;

    if (!emailEnabled) {
      console.log("Email notifications disabled by user preferences");
      return new Response(JSON.stringify({ success: true, skipped: true, reason: 'email_disabled' }), {
        status: 200,
        headers: { "Content-Type": "application/json", ...corsHeaders },
      });
    }

    // Get user email if not provided
    let email = user_email;
    let userName = data.student_name || data.user_name;
    if (!email && user_id) {
      const { data: profile } = await supabase
        .from("profiles")
        .select("email, full_name")
        .eq("user_id", user_id)
        .single();
      
      email = profile?.email;
      userName = userName || escapeHtml(profile?.full_name);
    }

    if (!email) {
      throw new Error("No email address found for user");
    }

    let subject = "";
    let htmlContent = "";

    switch (type) {
      case "grade_update":
        subject = `Grade Update: ${rawData.assignment_title}`;
        htmlContent = `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
            <h1 style="color: #1a1a2e;">Grade Update</h1>
            <p>Hello${userName ? ` ${userName}` : ''},</p>
            <p>Your assignment <strong>${data.assignment_title}</strong> has been graded.</p>
            <div style="background: #f5f5f5; padding: 20px; border-radius: 8px; margin: 20px 0;">
              <p style="margin: 0;"><strong>Course:</strong> ${data.course_title || 'N/A'}</p>
              <p style="margin: 10px 0 0;"><strong>Score:</strong> ${data.score}/${data.max_score}</p>
              ${data.feedback ? `<p style="margin: 10px 0 0;"><strong>Feedback:</strong> ${data.feedback}</p>` : ''}
            </div>
            <p>Keep up the great work!</p>
            <p style="color: #666;">— The Academic Team</p>
          </div>
        `;
        break;

      case "course_published":
        subject = `New Course Available: ${rawData.course_title}`;
        htmlContent = `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
            <h1 style="color: #1a1a2e;">New Course Published!</h1>
            <p>Hello${userName ? ` ${userName}` : ''},</p>
            <p>A new course is now available for enrollment:</p>
            <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 25px; border-radius: 12px; margin: 20px 0;">
              <h2 style="margin: 0 0 10px;">${data.course_title}</h2>
              ${data.description ? `<p style="margin: 0; opacity: 0.9;">${data.description}</p>` : ''}
              ${data.instructor_name ? `<p style="margin: 10px 0 0; font-size: 14px;">Instructor: ${data.instructor_name}</p>` : ''}
            </div>
            <p>Don't miss out on this learning opportunity!</p>
            <p style="color: #666;">— The Academic Team</p>
          </div>
        `;
        break;

      case "attendance_alert":
        subject = `Attendance Alert: ${rawData.student_name}`;
        htmlContent = `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
            <h1 style="color: #1a1a2e;">Attendance Alert</h1>
            <p>Hello,</p>
            <p>This is to inform you about an attendance update:</p>
            <div style="background: ${data.status === 'absent' ? '#fee2e2' : '#fef3c7'}; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid ${data.status === 'absent' ? '#ef4444' : '#f59e0b'};">
              <p style="margin: 0;"><strong>Student:</strong> ${data.student_name}</p>
              <p style="margin: 10px 0 0;"><strong>Date:</strong> ${data.date}</p>
              <p style="margin: 10px 0 0;"><strong>Status:</strong> ${data.status}</p>
              ${data.notes ? `<p style="margin: 10px 0 0;"><strong>Notes:</strong> ${data.notes}</p>` : ''}
            </div>
            <p>Please contact the school if you have any questions.</p>
            <p style="color: #666;">— The Academic Team</p>
          </div>
        `;
        break;

      case "course_completed":
        subject = `🎉 Congratulations! You've completed ${rawData.course_title}`;
        htmlContent = `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
            <div style="background: linear-gradient(135deg, #10b981 0%, #059669 100%); color: white; padding: 30px; border-radius: 12px; text-align: center;">
              <h1 style="margin: 0; font-size: 28px;">🎓 Course Completed!</h1>
            </div>
            <div style="padding: 30px;">
              <p>Hello${userName ? ` ${userName}` : ''},</p>
              <p>Congratulations on completing <strong>${data.course_title}</strong>!</p>
              <div style="background: #f0fdf4; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #10b981;">
                <p style="margin: 0; font-size: 18px; font-weight: bold; color: #059669;">🏆 You've achieved 100% completion!</p>
                ${data.completion_date ? `<p style="margin: 10px 0 0; color: #666;">Completed on: ${data.completion_date}</p>` : ''}
              </div>
              <p>You can now download your certificate from your student progress page.</p>
              <p>Keep up the excellent work!</p>
              <p style="color: #666; margin-top: 30px;">— The Academic Team</p>
            </div>
          </div>
        `;
        break;

      case "badge_earned":
        subject = `🏅 You've earned a new badge: ${rawData.badge_name}`;
        htmlContent = `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
            <div style="background: linear-gradient(135deg, #f59e0b 0%, #d97706 100%); color: white; padding: 30px; border-radius: 12px; text-align: center;">
              <span style="font-size: 60px; display: block; margin-bottom: 10px;">${data.badge_icon || '🏅'}</span>
              <h1 style="margin: 0; font-size: 24px;">New Badge Earned!</h1>
            </div>
            <div style="padding: 30px;">
              <p>Hello${userName ? ` ${userName}` : ''},</p>
              <p>You've earned a new achievement badge!</p>
              <div style="background: #fffbeb; padding: 20px; border-radius: 8px; margin: 20px 0; text-align: center; border: 2px solid #f59e0b;">
                <p style="font-size: 40px; margin: 0;">${data.badge_icon || '🏅'}</p>
                <h2 style="margin: 10px 0 5px; color: #d97706;">${data.badge_name}</h2>
                <p style="margin: 0; color: #666;">${data.badge_description || ''}</p>
              </div>
              <p>Keep achieving milestones to earn more badges!</p>
              <p style="color: #666; margin-top: 30px;">— The Academic Team</p>
            </div>
          </div>
        `;
        break;

      case "leaderboard_top":
        subject = `🏆 You're now #${rawData.rank} on the leaderboard!`;
        htmlContent = `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
            <div style="background: linear-gradient(135deg, #8b5cf6 0%, #7c3aed 100%); color: white; padding: 30px; border-radius: 12px; text-align: center;">
              <h1 style="margin: 0; font-size: 28px;">🏆 Leaderboard Update!</h1>
            </div>
            <div style="padding: 30px;">
              <p>Hello${userName ? ` ${userName}` : ''},</p>
              <p>Exciting news! You've reached a top position on the leaderboard!</p>
              <div style="background: linear-gradient(135deg, #faf5ff 0%, #f3e8ff 100%); padding: 25px; border-radius: 12px; margin: 20px 0; text-align: center; border: 2px solid #8b5cf6;">
                <p style="font-size: 48px; margin: 0; font-weight: bold; color: #7c3aed;">#${data.rank}</p>
                <p style="margin: 10px 0 0; color: #666; font-size: 18px;">Overall Score: ${data.score?.toFixed(1) || 'N/A'}%</p>
              </div>
              ${data.previous_rank ? `<p>You moved up from #${data.previous_rank}! Great progress!</p>` : ''}
              <p>Keep learning and improving to maintain your top position!</p>
              <p style="color: #666; margin-top: 30px;">— The Academic Team</p>
            </div>
          </div>
        `;
        break;

      case "event_reminder":
        subject = `⏰ Reminder: ${rawData.event_title} is coming up!`;
        htmlContent = `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
            <div style="background: linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%); color: white; padding: 30px; border-radius: 12px; text-align: center;">
              <span style="font-size: 48px; display: block; margin-bottom: 10px;">⏰</span>
              <h1 style="margin: 0; font-size: 24px;">Event Reminder</h1>
            </div>
            <div style="padding: 30px;">
              <p>Hello${userName ? ` ${userName}` : ''},</p>
              <p>This is a friendly reminder about an upcoming event you're registered for:</p>
              <div style="background: #eff6ff; padding: 25px; border-radius: 12px; margin: 20px 0; border-left: 4px solid #3b82f6;">
                <h2 style="margin: 0 0 15px; color: #1d4ed8;">${data.event_title}</h2>
                <p style="margin: 0 0 8px; color: #374151;"><strong>📅 Date:</strong> ${data.event_date}</p>
                ${data.event_time ? `<p style="margin: 0 0 8px; color: #374151;"><strong>🕐 Time:</strong> ${data.event_time}</p>` : ''}
                ${data.location ? `<p style="margin: 0 0 8px; color: #374151;"><strong>📍 Location:</strong> ${data.location}</p>` : ''}
                ${data.description ? `<p style="margin: 15px 0 0; color: #6b7280; font-style: italic;">${data.description}</p>` : ''}
              </div>
              <p style="background: #fef3c7; padding: 15px; border-radius: 8px; color: #92400e;">
                <strong>⏱️ Starts in:</strong> ${data.time_until || 'Soon'}
              </p>
              <p>Don't forget to mark your calendar!</p>
              <p style="color: #666; margin-top: 30px;">— The Academic Team</p>
            </div>
          </div>
        `;
        break;

      case "assignment_due":
        subject = `📝 Assignment Due Soon: ${rawData.assignment_title}`;
        htmlContent = `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
            <div style="background: linear-gradient(135deg, #ef4444 0%, #dc2626 100%); color: white; padding: 30px; border-radius: 12px; text-align: center;">
              <span style="font-size: 48px; display: block; margin-bottom: 10px;">📝</span>
              <h1 style="margin: 0; font-size: 24px;">Assignment Due Soon!</h1>
            </div>
            <div style="padding: 30px;">
              <p>Hello${userName ? ` ${userName}` : ''},</p>
              <p>This is a reminder that your assignment is due soon:</p>
              <div style="background: #fef2f2; padding: 25px; border-radius: 12px; margin: 20px 0; border-left: 4px solid #ef4444;">
                <h2 style="margin: 0 0 15px; color: #dc2626;">${data.assignment_title}</h2>
                <p style="margin: 0 0 8px; color: #374151;"><strong>📚 Course:</strong> ${data.course_title || 'N/A'}</p>
                <p style="margin: 0 0 8px; color: #374151;"><strong>📅 Due Date:</strong> ${data.due_date}</p>
                ${data.max_score ? `<p style="margin: 0; color: #374151;"><strong>📊 Max Score:</strong> ${data.max_score} points</p>` : ''}
              </div>
              <p>Make sure to submit your work before the deadline!</p>
              <p style="color: #666; margin-top: 30px;">— The Academic Team</p>
            </div>
          </div>
        `;
        break;

      case "quiz_available":
        subject = `📋 New Quiz Available: ${rawData.quiz_title}`;
        htmlContent = `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
            <div style="background: linear-gradient(135deg, #06b6d4 0%, #0891b2 100%); color: white; padding: 30px; border-radius: 12px; text-align: center;">
              <span style="font-size: 48px; display: block; margin-bottom: 10px;">📋</span>
              <h1 style="margin: 0; font-size: 24px;">New Quiz Available!</h1>
            </div>
            <div style="padding: 30px;">
              <p>Hello${userName ? ` ${userName}` : ''},</p>
              <p>A new quiz is available for you to take:</p>
              <div style="background: #ecfeff; padding: 25px; border-radius: 12px; margin: 20px 0; border-left: 4px solid #06b6d4;">
                <h2 style="margin: 0 0 15px; color: #0891b2;">${data.quiz_title}</h2>
                <p style="margin: 0 0 8px; color: #374151;"><strong>📚 Course:</strong> ${data.course_title || 'N/A'}</p>
                ${data.time_limit ? `<p style="margin: 0 0 8px; color: #374151;"><strong>⏱️ Time Limit:</strong> ${data.time_limit} minutes</p>` : ''}
                ${data.passing_score ? `<p style="margin: 0; color: #374151;"><strong>✅ Passing Score:</strong> ${data.passing_score}%</p>` : ''}
              </div>
              <p>Good luck with your quiz!</p>
              <p style="color: #666; margin-top: 30px;">— The Academic Team</p>
            </div>
          </div>
        `;
        break;

      case "announcement":
        subject = `📢 ${rawData.title || 'New Announcement'}`;
        htmlContent = `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
            <div style="background: linear-gradient(135deg, #6366f1 0%, #4f46e5 100%); color: white; padding: 30px; border-radius: 12px; text-align: center;">
              <span style="font-size: 48px; display: block; margin-bottom: 10px;">📢</span>
              <h1 style="margin: 0; font-size: 24px;">Announcement</h1>
            </div>
            <div style="padding: 30px;">
              <p>Hello${userName ? ` ${userName}` : ''},</p>
              <div style="background: #eef2ff; padding: 25px; border-radius: 12px; margin: 20px 0; border-left: 4px solid #6366f1;">
                <h2 style="margin: 0 0 15px; color: #4f46e5;">${data.title}</h2>
                <p style="margin: 0; color: #374151; line-height: 1.6;">${data.message}</p>
              </div>
              ${data.action_url ? `<a href="${data.action_url}" style="display: inline-block; background: #4f46e5; color: white; padding: 12px 24px; text-decoration: none; border-radius: 8px; font-weight: 600;">Learn More</a>` : ''}
              <p style="color: #666; margin-top: 30px;">— The Academic Team</p>
            </div>
          </div>
        `;
        break;

      case "fee_reminder":
        subject = `💳 Payment Reminder: ${rawData.fee_type || 'Tuition Fee'}`;
        htmlContent = `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
            <div style="background: linear-gradient(135deg, #f97316 0%, #ea580c 100%); color: white; padding: 30px; border-radius: 12px; text-align: center;">
              <span style="font-size: 48px; display: block; margin-bottom: 10px;">💳</span>
              <h1 style="margin: 0; font-size: 24px;">Payment Reminder</h1>
            </div>
            <div style="padding: 30px;">
              <p>Hello${userName ? ` ${userName}` : ''},</p>
              <p>This is a reminder about an upcoming payment:</p>
              <div style="background: #fff7ed; padding: 25px; border-radius: 12px; margin: 20px 0; border-left: 4px solid #f97316;">
                <h2 style="margin: 0 0 15px; color: #ea580c;">${data.fee_type || 'Tuition Fee'}</h2>
                <p style="margin: 0 0 8px; color: #374151;"><strong>💰 Amount:</strong> $${data.amount}</p>
                <p style="margin: 0 0 8px; color: #374151;"><strong>📅 Due Date:</strong> ${data.due_date}</p>
                ${data.description ? `<p style="margin: 15px 0 0; color: #6b7280;">${data.description}</p>` : ''}
              </div>
              <p>Please ensure timely payment to avoid any late fees.</p>
              <p style="color: #666; margin-top: 30px;">— The Academic Team</p>
            </div>
          </div>
        `;
        break;

      case "link_code_generated":
        subject = `🔗 ${rawData.student_name} has shared a link code with you`;
        htmlContent = `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
            <div style="background: linear-gradient(135deg, #10b981 0%, #059669 100%); color: white; padding: 30px; border-radius: 12px; text-align: center;">
              <span style="font-size: 48px; display: block; margin-bottom: 10px;">🔗</span>
              <h1 style="margin: 0; font-size: 24px;">Parent Link Code</h1>
            </div>
            <div style="padding: 30px;">
              <p>Hello,</p>
              <p><strong>${data.student_name}</strong> has generated a link code to connect you to their academic account.</p>
              <div style="background: #f0fdf4; padding: 25px; border-radius: 12px; margin: 20px 0; text-align: center; border: 2px solid #10b981;">
                <p style="margin: 0 0 10px; color: #666; font-size: 14px;">Your Link Code:</p>
                <p style="font-size: 36px; font-weight: bold; color: #059669; margin: 0; letter-spacing: 4px;">${data.link_code}</p>
              </div>
              <div style="background: #fef3c7; padding: 15px; border-radius: 8px; margin: 20px 0;">
                <p style="margin: 0; color: #92400e;">
                  <strong>⏱️ Expires:</strong> ${data.expires_at}
                </p>
                ${data.max_uses ? `<p style="margin: 8px 0 0; color: #92400e;"><strong>📊 Max Uses:</strong> ${data.max_uses}</p>` : ''}
              </div>
              <p>To link your account:</p>
              <ol style="color: #374151; line-height: 1.8;">
                <li>Log in to the Parent Portal</li>
                <li>Go to "Link Student"</li>
                <li>Enter the code above</li>
              </ol>
              <p style="color: #666; margin-top: 30px;">— The Academic Team</p>
            </div>
          </div>
        `;
        break;

      default:
        throw new Error(`Unknown notification type: ${type}`);
    }

    // Send email via Resend API
    let emailResponse = null;
    if (resendApiKey) {
      const response = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${resendApiKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from: "Academic Portal <onboarding@resend.dev>",
          to: [email],
          subject,
          html: htmlContent,
        }),
      });

      emailResponse = await response.json();
      console.log("Email sent successfully:", emailResponse);
    } else {
      console.log("RESEND_API_KEY not configured, skipping email send");
    }

    // Log notification in database
    if (user_id) {
      await supabase.from("email_notifications").insert({
        user_id,
        notification_type: type,
        subject,
        content: htmlContent,
        status: resendApiKey ? "sent" : "pending",
        sent_at: resendApiKey ? new Date().toISOString() : null,
      });
    }

    return new Response(JSON.stringify({ success: true, emailResponse }), {
      status: 200,
      headers: { "Content-Type": "application/json", ...corsHeaders },
    });
  } catch (error: any) {
    console.error("Error in send-notification function:", error);
    return new Response(
      JSON.stringify({ error: error.message }),
      {
        status: 500,
        headers: { "Content-Type": "application/json", ...corsHeaders },
      }
    );
  }
};

serve(handler);
