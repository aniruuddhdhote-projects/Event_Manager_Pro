import speakeasy from "speakeasy";
import QRCode from "qrcode";

export const generateSecret = async (email) => {
  const secret = speakeasy.generateSecret({
    name: `EventManagerPro (${email})`
  });

  const qr = await QRCode.toDataURL(secret.otpauth_url);

  return {
    base32: secret.base32,
    qr
  };
};

export const verifyTotp = (token, secret) => {
  return speakeasy.totp.verify({
    secret,
    encoding: "base32",
    token,
    window: 2
  });
};
