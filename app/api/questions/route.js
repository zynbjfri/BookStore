import { NextResponse } from "next/server";
import connectToDatabase from "@/app/lib/db";
import Question from "@/models/Question";

await connectToDatabase();

export async function GET() {
  try {
    const questions = await Question.find().sort({ order: 1 });
    return NextResponse.json(questions);
  } catch (error) {
    return NextResponse.json(
      { message: "خطا در دریافت اطلاعات", error: error.message },
      { status: 500 }
    );
  }
}

export async function POST(request) {
  try {
    const { question, answer, order, isActive } = await request.json();
    console.log("📦 مقدار دریافتی order از کلاینت:", order);

    if (!question?.trim()) {
      return NextResponse.json(
        { message: "عنوان سوال الزامی است" },
        { status: 400 }
      );
    }

    if (!answer?.trim()) {
      return NextResponse.json(
        { message: "پاسخ سوال الزامی است" },
        { status: 400 }
      );
    }

    let finalOrder;
    if (!order || isNaN(Number(order)) || Number(order) <= 0) {
      const last = await Question.findOne().sort({ order: -1 });
      finalOrder = last ? last.order + 1 : 1;
    } else {
      finalOrder = Number(order);
    }

    const newQuestion = await Question.create({
      question: question.trim(),
      answer: answer.trim(),
      order: finalOrder,
      isActive: typeof isActive === "boolean" ? isActive : true,
    });

    return NextResponse.json(newQuestion, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      { message: "خطا در ایجاد سوال", error: error.message },
      { status: 500 }
    );
  }
}
