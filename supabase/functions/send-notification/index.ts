import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.89.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

interface NotificationRequest {
  type: 'grade_update' | 'course_published' | 'attendance_alert';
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
