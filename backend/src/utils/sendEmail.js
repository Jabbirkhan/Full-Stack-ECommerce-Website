import axios from "axios";

const sendEmail = async ({ to, subject, text, replyTo }) => {
    try {
        const response = await axios.post("https://api.brevo.com/v3/smtp/email",
            {
                sender: {
                    name: "E-Commerce",
                    email: process.env.SENDER_EMAIL,
                },
                to: [{email: to}],
                ...(replyTo && { replyTo }),
                subject,
                textContent: text,
            },
            {
                headers: {
                    accept: "application/json",
                    "api-key": process.env.BREVO_API_KEY,
                    "content-type": "application/json",
                },
            }
        );

        return response.data;

    } catch (error) {
        throw new Error("Failed to send email");
    }
};

export default sendEmail;