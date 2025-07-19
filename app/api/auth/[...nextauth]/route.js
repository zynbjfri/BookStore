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
        const { identifier, password, otpCode } = credentials;
        let user = null;

        if (emailRegex.test(identifier)) {
          user = await User.findOne({ email: identifier });
        } else if (phoneNumberRegex.test(identifier)) {
          user = await User.findOne({ phoneNumber: identifier });
        }

        if (!user) throw new Error("اطلاعات وارد شده درست نمی‌باشد");

        if (password) {
          const valid = await bcrypt.compare(password, user.password);
          if (!valid) throw new Error("اطلاعات وارد شده درست نمی‌باشد");
          if (!user.isActive) throw new Error("ACCOUNT_NOT_ACTIVE");
          return user;
        }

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

        throw new Error("اطلاعات وارد شده درست نمی‌باشد");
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
    async jwt({ token, user, trigger, session }) {
      if (user) {
        token.id = user.id;
        token.firstname = user.firstname;
        token.lastname = user.lastname;
        token.phoneNumber = user.phoneNumber;
        token.role = user.role;
        token.isActive = user.isActive;
        token.avatar = user.avatar;
      }
      if (trigger === "update" && session?.avatar) {
        token.avatar = session.avatar; // آواتار جدید
      }

      //  در هر درخواست (همیشه) مطمئن می‌شویم آخرین آواتار را داریم
      if (!token.avatar) {
        const dbUser = await User.findById(token.id).select("avatar");
        token.avatar = dbUser?.avatar || null;
      }
      return token;
    },
    async session({ session, token }) {
      session.user = {
        id: token.id,
        firstname: token.firstname,
        lastname: token.lastname,
        phoneNumber: token.phoneNumber,
        role: token.role,
        isActive: token.isActive,
        avatar: token.avatar,
      };
      return session;
    },
  },
};

const handler = NextAuth(authOptions);
export { handler as GET, handler as POST };
