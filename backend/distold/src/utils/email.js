"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.sendResetEmail = void 0;
const nodemailer_1 = __importDefault(require("nodemailer"));
const sendResetEmail = async (email, link) => {
    const transporter = nodemailer_1.default.createTransport({
        host: process.env.MAIL_HOST,
        port: Number(process.env.MAIL_PORT) || 587,
        secure: false,
        auth: {
            user: process.env.MAIL_USERNAME,
            pass: process.env.MAIL_PASSWORD,
        },
        tls: {
            rejectUnauthorized: false,
        },
    });
    await transporter.sendMail({
        from: `"Support" <${process.env.MAIL_FROM_ADDRESS}>`,
        to: email,
        subject: "Reset your password",
        html: `
      <p>Click below to reset your password:</p>
      <a href="${link}" target="_blank">${link}</a>
    `,
    });
};
exports.sendResetEmail = sendResetEmail;
