const OpenAI = require('openai');

class AIService {
    constructor() {
        this.client = null;
        if (process.env.OPENAI_API_KEY) {
            this.client = new OpenAI({
                apiKey: process.env.OPENAI_API_KEY
            });
        }
    }

    async generateEmail(context) {
        // If no API key, return a stub email
        if (!this.client) {
            return this.generateStubEmail(context);
        }

        try {
            const { purpose = 'job application', tone = 'professional', additionalContext = '' } = context;

            const prompt = `Generate a professional cold email for ${purpose}. 
Tone: ${tone}
${additionalContext ? `Additional context: ${additionalContext}` : ''}

The email should:
- Be concise (under 150 words)
- Have a clear subject line
- Use placeholders like {{name}}, {{company}}, {{position}} where appropriate
- Be personable but professional
- Include a clear call to action

Format your response as JSON with "subject" and "body" fields.`;

            const response = await this.client.chat.completions.create({
                model: 'gpt-3.5-turbo',
                messages: [
                    { role: 'system', content: 'You are a professional email writer specializing in cold outreach.' },
                    { role: 'user', content: prompt }
                ],
                temperature: 0.7,
                max_tokens: 500
            });

            const content = response.choices[0].message.content;

            // Try to parse JSON response
            try {
                const parsed = JSON.parse(content);
                return {
                    subject: parsed.subject || 'Professional Inquiry',
                    body: parsed.body || content
                };
            } catch {
                // If not JSON, extract subject and body manually
                const lines = content.split('\n').filter(l => l.trim());
                return {
                    subject: lines[0].replace(/^(Subject:|Subject Line:)\s*/i, ''),
                    body: lines.slice(1).join('\n')
                };
            }
        } catch (error) {
            console.error('Error generating email with AI:', error);
            return this.generateStubEmail(context);
        }
    }

    generateStubEmail(context) {
        const { purpose = 'job application', tone = 'professional' } = context;

        const templates = {
            'job application': {
                subject: 'Application for {{position}} at {{company}}',
                body: `Dear {{name}},

I hope this email finds you well. I am writing to express my strong interest in the {{position}} position at {{company}}.

With my background in software development and proven track record of delivering high-quality solutions, I believe I would be a valuable addition to your team.

I have attached my resume for your review and would welcome the opportunity to discuss how my skills and experience align with your needs.

Thank you for considering my application. I look forward to hearing from you.

Best regards,
[Your Name]`
            },
            'networking': {
                subject: 'Connecting with {{company}} - {{name}}',
                body: `Hi {{name}},

I came across your profile and was impressed by your work at {{company}}. I'm currently exploring opportunities in the industry and would love to connect and learn from your experience.

Would you be open to a brief conversation sometime?

Looking forward to connecting!

Best,
[Your Name]`
            },
            'general': {
                subject: 'Professional Inquiry - {{company}}',
                body: `Dear {{name}},

I hope this message finds you well. I am reaching out to introduce myself and explore potential opportunities at {{company}}.

I would appreciate the chance to discuss how my skills might contribute to your team.

Thank you for your time and consideration.

Best regards,
[Your Name]`
            }
        };

        return templates[purpose] || templates['general'];
    }
}

module.exports = new AIService();
