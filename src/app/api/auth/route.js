import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import User from "@/models/User";

const otpStore = new Map();

export async function POST(request) {
  try {
    const body = await request.json();

    const {
      action,
      phone,
      otp,
      pin,
      name,
    } = body;

    await connectDB();

    // ==========================
    // REGISTER
    // ==========================

    if (action === "register") {
      if (!name || !name.trim()) {
        return NextResponse.json({
          success: false,
          message: "Name is required.",
        });
      }

      if (!/^\d{10}$/.test(phone)) {
        return NextResponse.json({
          success: false,
          message: "Invalid mobile number.",
        });
      }

      if (!/^\d{6}$/.test(pin)) {
        return NextResponse.json({
          success: false,
          message: "PIN must contain 6 digits.",
        });
      }

      const existingUser = await User.findOne({
        phone,
      });

      if (existingUser) {
        return NextResponse.json({
          success: false,
          message:
            "This mobile number is already registered.",
        });
      }

      const user = await User.create({
        name: name.trim(),
        phone,
        pin,
        balance: 50000,
      });

      return NextResponse.json({
        success: true,
        message: "Account created successfully.",
        user: {
          id: user._id,
          name: user.name,
          phone: user.phone,
          balance: user.balance,
        },
      });
    }

    // ==========================
    // PIN LOGIN
    // ==========================

    if (action === "pin-login") {
      if (!/^\d{10}$/.test(phone)) {
        return NextResponse.json({
          success: false,
          message: "Invalid mobile number.",
        });
      }

      if (!/^\d{6}$/.test(pin)) {
        return NextResponse.json({
          success: false,
          message: "PIN must contain 6 digits.",
        });
      }

      const user = await User.findOne({
        phone,
      });

      if (!user) {
        return NextResponse.json({
          success: false,
          message:
            "Account not found. Please register first.",
        });
      }

      if (user.pin !== pin) {
        return NextResponse.json({
          success: false,
          message: "Incorrect PIN.",
        });
      }

      return NextResponse.json({
        success: true,
        message: "Login successful.",
        user: {
          id: user._id,
          name: user.name,
          phone: user.phone,
          balance: user.balance,
        },
      });
    }

    // ==========================
    // GENERATE OTP
    // ==========================

    if (action === "generate-otp") {
      if (!/^\d{10}$/.test(phone)) {
        return NextResponse.json({
          success: false,
          message: "Invalid mobile number.",
        });
      }

      const generatedOTP = Math.floor(
        100000 + Math.random() * 900000
      ).toString();

      otpStore.set(phone, {
        otp: generatedOTP,
        expiresAt:
          Date.now() + 5 * 60 * 1000,
      });

      console.log(
        `OTP for ${phone}: ${generatedOTP}`
      );

      return NextResponse.json({
        success: true,
        message: "OTP generated successfully.",
        otp: generatedOTP,
      });
    }

    // ==========================
    // VERIFY OTP
    // ==========================

    if (action === "verify-otp") {
      const storedOTP = otpStore.get(phone);

      if (!storedOTP) {
        return NextResponse.json({
          success: false,
          message:
            "OTP not found. Generate a new OTP.",
        });
      }

      if (Date.now() > storedOTP.expiresAt) {
        otpStore.delete(phone);

        return NextResponse.json({
          success: false,
          message: "OTP expired.",
        });
      }

      if (storedOTP.otp !== otp) {
        return NextResponse.json({
          success: false,
          message: "Incorrect OTP.",
        });
      }

      otpStore.delete(phone);

      let user = await User.findOne({
        phone,
      });

      if (!user) {
        user = await User.create({
          phone,
          name: "BankGuard User",
          pin: "000000",
          balance: 50000,
        });
      }

      return NextResponse.json({
        success: true,
        message: "OTP login successful.",
        user: {
          id: user._id,
          name: user.name,
          phone: user.phone,
          balance: user.balance,
        },
      });
    }

    return NextResponse.json(
      {
        success: false,
        message: "Invalid authentication action.",
      },
      { status: 400 }
    );

  } catch (error) {
    console.error(
      "Authentication error:",
      error
    );

    return NextResponse.json(
      {
        success: false,
        message: "Server error.",
      },
      { status: 500 }
    );
  }
}