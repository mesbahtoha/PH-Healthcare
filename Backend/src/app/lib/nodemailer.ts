import nodemailer from "nodemailer";
import config from "../config";

export const transporter = nodemailer.createTransport({
	service: "gmail",
	auth: {
		user: config.smtp_user,
		pass: config.smtp_password,
	},
	// Serverless-safe timeouts. Without these a stalled SMTP handshake keeps
	// the lambda open until the platform kills it (504 / gateway timeout).
	connectionTimeout: 10_000,
	greetingTimeout: 10_000,
	socketTimeout: 20_000,
});
