import NextAuth from "next-auth";
import CredentialProvider from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";
import { emailRegex, phoneNumberRegex } from "@/app/utils/regex";
import connectToDatabase from "@/app/lib/db";
import User from "@/models/User";
import { hashOtp } from "@/app/utils/hashOtp";

export const authOptions = {
  providers: [
    CredentialProvider({
      id: "credentials",
      name: "Credentials",
      async authorize(credentials) {
        await connectToDatabase();
        try {
          const { identifier, password, otpCode } = credentials;
          let user = null;

          if (emailRegex.test(identifier)) {
            user = await User.findOne({
              email: identifier,
            });
          } else if (phoneNumberRegex.test(identifier)) {
            user = await User.findOne({
              phoneNumber: identifier,
            });
          }
          if (!user) throw new Error("اطلاعات وارد شده درست نمی باشد");

          // اگر رمز داده بود: ورود با رمز
          if (password) {
            const valid = await bcrypt.compare(password, user.password);
            if (!valid) {
              throw new Error("اطلاعات وارد شده درست نمی باشد");
            } else {
              if (!user.isActive) throw new Error("ACCOUNT_NOT_ACTIVE");
              return user;
            }
          }

          // اگر کد OTP داده بود: ورود با کد
          if (otpCode) {
            const hashedOtp = hashOtp(otpCode);
            const Otp = (await import("@/models/Otp")).default;
            const otp = await Otp.findOne({
              phoneNumber: user.phoneNumber,
              code: hashedOtp,
            });

            if (!otp) throw new Error("کد وارد شده صحیح نیست");
            if (otp.expiresAt < new Date()) throw new Error("کد منقضی شده است");
            await Otp.deleteOne({ _id: otp._id });
            return user;
          }

          throw new Error("اطلاعات وارد شده درست نمی باشد");
        } catch (err) {
          throw new Error(err.message || "خطای ورود");
        }
      },
    }),
  ],
  pages: {
    error: "/login",
  },
  session: {
    strategy: "jwt",
  },

  jwt: {
    secret: process.env.NEXTAUTH_SECRET,
  },
  secret: process.env.NEXTAUTH_SECRET,
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.firstname=user.firstname;
        token.lastname=user.lastname;
        token.phoneNumber = user.phoneNumber;
        token.role = user.role;
        token.isActive = user.isActive;
      }
      return token;
    },

    async session({ session, token }) {
      session.user = {
        id: token.id,
        firstname:token.firstname,
        lastname:token.lastname,
        phoneNumber: token.phoneNumber,
        role: token.role,
        isActive: token.isActive,
      };
      return session;
    },
  },
};

const handler = NextAuth(authOptions);

export { handler as GET, handler as POST };