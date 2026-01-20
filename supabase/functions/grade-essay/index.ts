import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

interface GradeRequest {
  essayContent: string;
  assignmentTitle: string;
  assignmentDescription?: string;
  maxScore: number;
  rubric?: string;
}

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { essayContent, assignmentTitle, assignmentDescription, maxScore, rubric } = await req.json() as GradeRequest;

    if (!essayContent || !assignmentTitle) {
      return new Response(
        JSON.stringify({ error: "Essay content and assignment title are required" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) {
      throw new Error("LOVABLE_API_KEY is not configured");
    }

    const systemPrompt = `You are an experienced academic grading assistant. Your task is to evaluate student essay submissions and provide:
1. A suggested score based on the rubric and assignment requirements
2. Detailed, constructive feedback that helps the student improve

Be fair, encouraging, and specific in your feedback. Point out both strengths and areas for improvement.
Focus on:
- Content quality and depth of understanding
- Organization and structure
- Clarity of expression
- Supporting evidence and examples
- Grammar and mechanics (but don't over-penalize minor errors)

Always provide actionable suggestions for improvement.`;

    const userPrompt = `Please grade the following student submission:

**Assignment Title:** ${assignmentTitle}
${assignmentDescription ? `**Assignment Description:** ${assignmentDescription}` : ''}
**Maximum Score:** ${maxScore} points
${rubric ? `**Grading Rubric:** ${rubric}` : ''}

**Student's Submission:**
${essayContent}

Please provide your assessment using the suggest_grade function.`;

    const response = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${LOVABLE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "google/gemini-3-flash-preview",
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userPrompt }
        ],
        tools: [
          {
            type: "function",
            function: {
              name: "suggest_grade",
              description: "Provide a suggested grade and feedback for the student submission",
              parameters: {
                type: "object",
                properties: {
                  suggestedScore: {
                    type: "number",
                    description: `The suggested score out of ${maxScore} points`
                  },
                  feedback: {
                    type: "string",
                    description: "Detailed constructive feedback for the student, including strengths and areas for improvement"
                  },
                  strengths: {
                    type: "array",
                    items: { type: "string" },
                    description: "List of specific strengths in the submission"
                  },
                  improvements: {
                    type: "array",
                    items: { type: "string" },
                    description: "List of specific areas that could be improved"
                  },
                  confidence: {
                    type: "string",
                    enum: ["high", "medium", "low"],
                    description: "Confidence level in the suggested grade"
                  }
                },
                required: ["suggestedScore", "feedback", "strengths", "improvements", "confidence"],
                additionalProperties: false
              }
            }
          }
        ],
        tool_choice: { type: "function", function: { name: "suggest_grade" } }
      }),
    });

    if (!response.ok) {
      if (response.status === 429) {
        return new Response(
          JSON.stringify({ error: "Rate limit exceeded. Please try again later." }),
          { status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
      if (response.status === 402) {
        return new Response(
          JSON.stringify({ error: "AI credits exhausted. Please add credits to continue." }),
          { status: 402, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
      const errorText = await response.text();
      console.error("AI gateway error:", response.status, errorText);
      return new Response(
        JSON.stringify({ error: "Failed to get AI grading suggestion" }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const data = await response.json();
    
    // Extract the tool call response
    const toolCall = data.choices?.[0]?.message?.tool_calls?.[0];
    if (!toolCall || toolCall.function.name !== "suggest_grade") {
      throw new Error("Invalid response from AI");
    }

    const gradeResult = JSON.parse(toolCall.function.arguments);
    
    // Ensure score is within bounds
    gradeResult.suggestedScore = Math.max(0, Math.min(maxScore, Math.round(gradeResult.suggestedScore)));

    return new Response(
      JSON.stringify(gradeResult),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );

  } catch (error) {
    console.error("Grade essay error:", error);
    return new Response(
      JSON.stringify({ error: error instanceof Error ? error.message : "Unknown error occurred" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
