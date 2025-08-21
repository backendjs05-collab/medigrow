const { sendEmail } = require('../config/email');

// In-memory OTP store (renamed to avoid legacy reference confusion)
const inMemoryOtpStore = new Map();
console.log('[otpService] module loaded');

function generateOTP() {
	const code = Math.floor(100000 + Math.random() * 900000).toString();
	console.log('[otpService] generateOTP ->', code);
	return code;
}

async function sendOTP(identifier, preference, otp) {
	try {
		console.log('[otpService] sendOTP', { identifier, preference, otp });
		if (preference === 'email') {
			const subject = 'Larnik E-Learning - OTP Verification';
			const html = `
				<h2>OTP Verification</h2>
				<p>Your OTP for login is: <strong>${otp}</strong></p>
				<p>This OTP is valid for 10 minutes.</p>
				<p>If you didn't request this, please ignore.</p>
			`;
			const result = await sendEmail(identifier, subject, html);
			return result.success;
		} else {
			// SMS OTP - In production, integrate with SMS service like Twilio
			console.log(`SMS OTP ${otp} sent to ${identifier}`);
			return true;
		}
	} catch (error) {
		console.error('OTP sending error:', error);
		return false;
	}
}

function storeOTP(identifier, otp) {
	const expiry = Date.now() + 10 * 60 * 1000; // 10 minutes
	inMemoryOtpStore.set(identifier, { otp, expiry });
	console.log('[otpService] storeOTP', { identifier, expiry });
	setTimeout(() => {
		inMemoryOtpStore.delete(identifier);
	}, 10 * 60 * 1000);
}

function verifyOTP(identifier, otp) {
	const stored = inMemoryOtpStore.get(identifier);
	console.log('[otpService] verifyOTP', { identifier, present: !!stored });
	if (!stored) return false;
	if (Date.now() > stored.expiry) {
		inMemoryOtpStore.delete(identifier);
		return false;
	}
	if (stored.otp === otp) {
		inMemoryOtpStore.delete(identifier);
		return true;
	}
	return false;
}

function clearOTP(identifier) {
	inMemoryOtpStore.delete(identifier);
}

module.exports = {
	generateOTP,
	sendOTP,
	storeOTP,
	verifyOTP,
	clearOTP
};
