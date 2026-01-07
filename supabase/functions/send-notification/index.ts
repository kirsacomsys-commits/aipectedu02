import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.89.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

interface NotificationRequest {
  type: 'grade_update' | 'course_published' | 'attendance_alert' | 'course_completed' | 'badge_earned' | 'leaderboard_top';
  user_id?: string;
  user_email?: string;
  data: Record<string, any>;
}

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

    const { type, user_id, user_email, data }: NotificationRequest = await req.json();

    console.log(`Processing ${type} notification`, { user_id, data });

    // Get user email if not provided
    let email = user_email;
    if (!email && user_id) {
      const { data: profile } = await supabase
        .from("profiles")
        .select("email, full_name")
        .eq("user_id", user_id)
        .single();
      
      email = profile?.email;
    }

    if (!email) {
      throw new Error("No email address found for user");
    }

    let subject = "";
    let htmlContent = "";

    switch (type) {
      case "grade_update":
        subject = `Grade Update: ${data.assignment_title}`;
        htmlContent = `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
            <h1 style="color: #1a1a2e;">Grade Update</h1>
            <p>Hello,</p>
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
        subject = `New Course Available: ${data.course_title}`;
        htmlContent = `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
            <h1 style="color: #1a1a2e;">New Course Published!</h1>
            <p>Hello,</p>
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
        subject = `Attendance Alert: ${data.student_name}`;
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
        subject = `🎉 Congratulations! You've completed ${data.course_title}`;
        htmlContent = `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
            <div style="background: linear-gradient(135deg, #10b981 0%, #059669 100%); color: white; padding: 30px; border-radius: 12px; text-align: center;">
              <h1 style="margin: 0; font-size: 28px;">🎓 Course Completed!</h1>
            </div>
            <div style="padding: 30px;">
              <p>Hello${data.student_name ? ` ${data.student_name}` : ''},</p>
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
        subject = `🏅 You've earned a new badge: ${data.badge_name}`;
        htmlContent = `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
            <div style="background: linear-gradient(135deg, #f59e0b 0%, #d97706 100%); color: white; padding: 30px; border-radius: 12px; text-align: center;">
              <span style="font-size: 60px; display: block; margin-bottom: 10px;">${data.badge_icon || '🏅'}</span>
              <h1 style="margin: 0; font-size: 24px;">New Badge Earned!</h1>
            </div>
            <div style="padding: 30px;">
              <p>Hello${data.student_name ? ` ${data.student_name}` : ''},</p>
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
        subject = `🏆 You're now #${data.rank} on the leaderboard!`;
        htmlContent = `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
            <div style="background: linear-gradient(135deg, #8b5cf6 0%, #7c3aed 100%); color: white; padding: 30px; border-radius: 12px; text-align: center;">
              <h1 style="margin: 0; font-size: 28px;">🏆 Leaderboard Update!</h1>
            </div>
            <div style="padding: 30px;">
              <p>Hello${data.student_name ? ` ${data.student_name}` : ''},</p>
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
