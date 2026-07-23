require("dotenv").config();
import { Response } from "express";
import { IUser } from "../models/user.model";
import { redis } from "./redis";

interface ITokenOptions {
  expires: Date;
  httpOnly: boolean;
  secure?: boolean;
  sameSite: "lax" | "strict" | "none" | undefined;
  maxAge: number;
}

const accessTokenExpire = parseInt(
  (process.env.ACCESS_TOKEN_EXPIRE as string) || "5",
);
const refreshTokenExpire = parseInt(
  (process.env.REFRESH_TOKEN_EXPIRE as string) || "3",
);

// ✅ تحديد البيئة
const isProduction = process.env.NODE_ENV === "production";

export const accessTokenOptions: ITokenOptions = {
  expires: new Date(Date.now() + accessTokenExpire * 60 * 60 * 1000),
  httpOnly: true,
  sameSite: isProduction ? "none" : "lax", // ✅ "lax" في development
  secure: isProduction, // ✅ true في production فقط
  maxAge: accessTokenExpire * 60 * 60 * 1000,
};

export const refreshTokenOptions: ITokenOptions = {
  expires: new Date(Date.now() + refreshTokenExpire * 24 * 60 * 60 * 1000),
  httpOnly: true,
  sameSite: isProduction ? "none" : "lax", // ✅ "lax" في development
  secure: isProduction, // ✅ true في production فقط
  maxAge: refreshTokenExpire * 24 * 60 * 60 * 1000,
};

export const sentToken = (user: IUser, statusCodes: number, res: Response) => {
  const accessToken = user.SignAccessToken();
  const refreshToken = user.SignRefreshToken();

  // ✅ حفظ في Redis لمدة 7 أيام
  redis.set(user._id.toString(), JSON.stringify(user), "EX", 604800);

  // ✅ إرسال الـ cookies
  res.cookie("access_token", accessToken, accessTokenOptions);
  res.cookie("refresh_token", refreshToken, refreshTokenOptions);

  res.status(statusCodes).json({
    success: true,
    accessToken,
    user,
  });
};
