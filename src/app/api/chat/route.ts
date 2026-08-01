import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { messages } from "@/db/schema";

function detectLang(text: string) {
  // Arabic Unicode range
  const arabic = /[\u0600-\u06FF]/;
  return arabic.test(text) ? "ar" : "fr";
}

function respond(text: string, lang: "fr" | "ar") {
  const lower = text.toLowerCase();
  if (lang === "ar") {
    if (lower.includes("رحلة") || lower.includes("سفر") || lower.includes("عرض")) {
      return "مرحباً! نقدم عروض سياحية مميزة إلى الجزائر والمغرب وتونس. هل تريد حجز رحلة أو استشارة حول الوجهات؟";
    }
    if (lower.includes("حجز") || lower.includes("موعد")) {
      return "يمكنك حجز موعد عبر الزر 'Réserver un rendez-vous'. سنتصل بك قريباً لتأكيد التفاصيل.";
    }
    if (lower.includes("اتصال") || lower.includes("هاتف") || lower.includes("واتساب")) {
      return "يمكنك الاتصال بنا على +213 555 12 34 56 أو عبر WhatsApp على نفس الرقم.";
    }
    return "شكراً لتواصلك! كيف يمكننا مساعدتك في تخطيط رحلتك القادمة؟";
  } else {
    if (lower.includes("offre") || lower.includes("voyage") || lower.includes("tour")) {
      return "Bienvenue ! Nous proposons des offres sur mesure en Algérie, au Maghreb et au Moyen-Orient. Souhaitez-vous découvrir nos circuits ou obtenir un devis ?";
    }
    if (lower.includes("rendez") || lower.includes("rdv") || lower.includes("réserver")) {
      return "Vous pouvez réserver un rendez-vous via le bouton dédié. Nous vous contacterons rapidement pour confirmer.";
    }
    if (lower.includes("contact") || lower.includes("téléphone") || lower.includes("whatsapp")) {
      return "Contactez-nous au +213 555 12 34 56 ou via WhatsApp au même numéro. Adresse : Bordj Bou Arréridj - Algérie.";
    }
    return "Bonjour ! Comment puis-je vous aider à organiser votre prochain voyage ?";
  }
}

export async function POST(req: NextRequest) {
  try {
    const { question, clientId } = await req.json();
    if (!question) {
      return NextResponse.json({ error: "Question requise" }, { status: 400 });
    }
    const lang = detectLang(question);
    const reponse = respond(question, lang === "ar" ? "ar" : "fr");
    await db.insert(messages).values({
      clientId: clientId ?? null,
      question,
      reponse,
    });
    return NextResponse.json({ reponse, lang });
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}
