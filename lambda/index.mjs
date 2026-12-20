// aws/lambda-handler.ts
import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import { DynamoDBDocumentClient, GetCommand, PutCommand, QueryCommand } from "@aws-sdk/lib-dynamodb";

// src/engine/ruleLibrary.ts
var AGRICULTURAL_RULE_LIBRARY = [
  // =========================================================
  // LIVESTOCK RULES (Welfare & young/weak animal safety first)
  // =========================================================
  {
    ruleId: "KK-LIVE-CALF-COLD-01",
    sourceReference: "NDDB & ICAR-CIRB Winter Calf Care Extension Guidelines",
    category: "livestock",
    subjectKeys: ["buffalo", "cow", "cattle", "calf"],
    stagesOrVulnerabilities: ["young_calf", "aged_sick"],
    conditions: ["frost_risk", "cold_wave", "dense_fog", "normal_winter"],
    regionApplicability: "North, Central & Eastern India Winter Regions",
    baseRiskScore: 98,
    verifiedCalculationAvailable: true,
    visualGuideId: "calf_shelter",
    timingCategory: "before_sunset",
    perUnitNeed: {
      dryStrawKg: 20,
      // 7-day dry bedding buffer (~3 kg/day refreshed)
      coveringSheets: 1,
      // windbreak curtain for calf corner
      fodderKg: 35,
      // 7-day clean roughage buffer
      labourUnits: 0.5
    },
    recommendation: {
      en: "Protect young calves and weak animals before sunset in a dry, draft-free shelter corner with thick straw bedding and windward curtains.",
      hi: "\u0938\u0942\u0930\u094D\u092F\u093E\u0938\u094D\u0924 \u0938\u0947 \u092A\u0939\u0932\u0947 \u091B\u094B\u091F\u0947 \u092C\u091B\u0921\u093C\u094B\u0902 \u0914\u0930 \u0915\u092E\u091C\u094B\u0930 \u092A\u0936\u0941\u0913\u0902 \u0915\u094B \u0938\u0942\u0916\u0947, \u0939\u0935\u093E-\u0930\u094B\u0927\u0940 \u0915\u094B\u0928\u0947 \u092E\u0947\u0902 \u092E\u094B\u091F\u0947 \u092A\u0941\u0906\u0932 \u0915\u0947 \u092C\u093F\u091B\u093E\u0935\u0928 \u0914\u0930 \u0939\u0935\u093E \u0915\u0940 \u0926\u093F\u0936\u093E \u092E\u0947\u0902 \u092A\u0930\u094D\u0926\u0947 \u0915\u0947 \u0938\u093E\u0925 \u0938\u0941\u0930\u0915\u094D\u0937\u093F\u0924 \u0915\u0930\u0947\u0902\u0964"
    },
    actionSteps: [
      {
        en: "Move the calf or weak animal to the driest interior corner before 5:00 PM.",
        hi: "\u0936\u093E\u092E 5:00 \u092C\u091C\u0947 \u0938\u0947 \u092A\u0939\u0932\u0947 \u092C\u091B\u0921\u093C\u0947 \u092F\u093E \u0915\u092E\u091C\u094B\u0930 \u092A\u0936\u0941 \u0915\u094B \u092C\u093E\u0921\u093C\u0947 \u0915\u0947 \u0938\u092C\u0938\u0947 \u0938\u0942\u0916\u0947 \u0905\u0902\u0926\u0930\u0942\u0928\u0940 \u0915\u094B\u0928\u0947 \u092E\u0947\u0902 \u0932\u093E\u090F\u0902\u0964"
      },
      {
        en: "Spread 10\u201315 cm of clean, dry straw bedding; remove damp straw immediately.",
        hi: "\u092B\u0930\u094D\u0936 \u092A\u0930 10\u201315 \u0938\u0947\u092E\u0940 \u0938\u093E\u092B \u0914\u0930 \u0938\u0942\u0916\u0947 \u092A\u0941\u0906\u0932 \u0915\u093E \u092C\u093F\u091B\u093E\u0935\u0928 \u092C\u093F\u091B\u093E\u090F\u0902; \u0917\u0940\u0932\u093E \u092C\u093F\u091B\u093E\u0935\u0928 \u0924\u0941\u0930\u0902\u0924 \u0939\u091F\u093E \u0926\u0947\u0902\u0964"
      },
      {
        en: "Hang jute gunny sacks or tarpaulin on the windward (north/west) opening while keeping the upper 20 cm open for ventilation.",
        hi: "\u0939\u0935\u093E \u0935\u093E\u0932\u0940 (\u0909\u0924\u094D\u0924\u0930/\u092A\u0936\u094D\u091A\u093F\u092E) \u0926\u093F\u0936\u093E \u092E\u0947\u0902 \u091C\u0942\u091F \u0915\u0947 \u092C\u094B\u0930\u0947 \u092F\u093E \u0924\u093F\u0930\u092A\u093E\u0932 \u0915\u093E \u092A\u0930\u094D\u0926\u093E \u0932\u0917\u093E\u090F\u0902, \u092A\u0930 \u090A\u092A\u0930 \u0938\u0947 20 \u0938\u0947\u092E\u0940 \u0939\u0935\u093E \u0928\u093F\u0915\u093E\u0938\u0940 \u0916\u0941\u0932\u0940 \u0930\u0916\u0947\u0902\u0964"
      },
      {
        en: "Offer clean, lukewarm drinking water instead of ice-cold standing water.",
        hi: "\u092C\u0930\u094D\u092B \u091C\u0948\u0938\u093E \u0920\u0902\u0921\u093E \u092A\u093E\u0928\u0940 \u0928 \u0926\u0947\u0915\u0930 \u0938\u093E\u092B \u0914\u0930 \u0939\u0932\u094D\u0915\u093E \u0917\u0941\u0928\u0917\u0941\u0928\u093E \u092A\u0940\u0928\u0947 \u0915\u093E \u092A\u093E\u0928\u0940 \u0926\u0947\u0902\u0964"
      }
    ],
    reasonTemplate: {
      en: "Young calves and weak/aged animals lose body heat rapidly during overnight cold drops and face severe chill stress on damp floors.",
      hi: "\u091B\u094B\u091F\u0947 \u092C\u091B\u0921\u093C\u0947 \u0914\u0930 \u0915\u092E\u091C\u094B\u0930/\u0935\u0943\u0926\u094D\u0927 \u092A\u0936\u0941 \u0920\u0902\u0921\u0940 \u0930\u093E\u0924\u094B\u0902 \u092E\u0947\u0902 \u0924\u0947\u091C\u0940 \u0938\u0947 \u0936\u0930\u0940\u0930 \u0915\u0940 \u0917\u0930\u094D\u092E\u0940 \u0916\u094B\u0924\u0947 \u0939\u0948\u0902 \u0914\u0930 \u0917\u0940\u0932\u0947 \u092B\u0930\u094D\u0936 \u092A\u0930 \u0917\u0902\u092D\u0940\u0930 \u0920\u0902\u0921 \u0915\u0947 \u0924\u0928\u093E\u0935 \u092E\u0947\u0902 \u0906 \u091C\u093E\u0924\u0947 \u0939\u0948\u0902\u0964"
    },
    safetyNotes: {
      en: "SAFETY WARNING: Never light indoor open fires, wood, or dung cakes inside closed shelters\u2014smoke causes fatal suffocation.",
      hi: "\u0938\u0941\u0930\u0915\u094D\u0937\u093E \u091A\u0947\u0924\u093E\u0935\u0928\u0940: \u092C\u0902\u0926 \u092A\u0936\u0941\u0936\u093E\u0932\u093E \u0915\u0947 \u0905\u0902\u0926\u0930 \u0915\u092D\u0940 \u092D\u0940 \u0932\u0915\u0921\u093C\u0940, \u0909\u092A\u0932\u0947 \u092F\u093E \u0916\u0941\u0932\u093E \u0927\u0941\u0906\u0902 \u0928 \u091C\u0932\u093E\u090F\u0902\u2014\u0927\u0941\u090F\u0902 \u0938\u0947 \u0926\u092E \u0918\u0941\u091F\u0928\u0947 \u0915\u093E \u091C\u093E\u0928\u0932\u0947\u0935\u093E \u0916\u0924\u0930\u093E \u0939\u094B\u0924\u093E \u0939\u0948\u0964"
    },
    fallbackAlternative: {
      en: "If tarpaulin is unavailable, stitch clean dry jute gunny sacks together for windbreaks and layer dry wheat/rice husk over elevated planks.",
      hi: "\u092F\u0926\u093F \u0924\u093F\u0930\u092A\u093E\u0932 \u0928\u0939\u0940\u0902 \u0939\u0948, \u0924\u094B \u0938\u093E\u092B \u0938\u0942\u0916\u0947 \u091C\u0942\u091F \u0915\u0947 \u092C\u094B\u0930\u0947 \u0938\u093F\u0932\u0915\u0930 \u0939\u0935\u093E-\u0930\u094B\u0927\u0940 \u092A\u0930\u094D\u0926\u093E \u092C\u0928\u093E\u090F\u0902 \u0914\u0930 \u0938\u0942\u0916\u0947 \u0924\u0916\u094D\u0924 \u092F\u093E \u092D\u0942\u0938\u0947 \u0915\u0940 \u092E\u094B\u091F\u0940 \u092A\u0930\u0924 \u092C\u093F\u091B\u093E\u090F\u0902\u0964"
    }
  },
  {
    ruleId: "KK-LIVE-BUFFALO-DAIRY-02",
    sourceReference: "ICAR-NDRI & State Animal Husbandry Winter Dairy Advisory",
    category: "livestock",
    subjectKeys: ["buffalo", "cow", "cattle", "other"],
    stagesOrVulnerabilities: ["lactating", "pregnant", "healthy_adult"],
    conditions: ["frost_risk", "cold_wave", "dense_fog", "normal_winter"],
    regionApplicability: "Indo-Gangetic Plains & Northern Dairy Belt",
    baseRiskScore: 90,
    verifiedCalculationAvailable: true,
    visualGuideId: "dairy_shelter",
    timingCategory: "before_sunset",
    perUnitNeed: {
      dryStrawKg: 35,
      // 7-day dry floor bedding (~5 kg/day)
      coveringSheets: 0.75,
      fodderKg: 105,
      // ~15 kg/day roughage equivalent
      labourUnits: 0.35
    },
    recommendation: {
      en: "Insulate concrete or damp floors with dry straw bedding, shield windward shed sides after dusk, and maintain clean dry fodder and lukewarm water.",
      hi: "\u092A\u0915\u094D\u0915\u0947 \u092F\u093E \u0928\u092E \u092B\u0930\u094D\u0936 \u092A\u0930 \u0938\u0942\u0916\u0947 \u092A\u0941\u0906\u0932 \u0915\u093E \u092C\u093F\u091B\u093E\u0935\u0928 \u092C\u093F\u091B\u093E\u090F\u0902, \u0936\u093E\u092E \u0915\u0947 \u092C\u093E\u0926 \u0939\u0935\u093E \u0915\u0940 \u0926\u093F\u0936\u093E \u092E\u0947\u0902 \u092A\u0930\u094D\u0926\u093E \u0932\u0917\u093E\u090F\u0902 \u0914\u0930 \u0938\u093E\u092B \u091A\u093E\u0930\u093E \u0935 \u0917\u0941\u0928\u0917\u0941\u0928\u093E \u092A\u093E\u0928\u0940 \u0926\u0947\u0902\u0964"
    },
    actionSteps: [
      {
        en: "Clear urine channels and sweep shed floor dry before laying fresh straw bedding.",
        hi: "\u0924\u093E\u091C\u093E \u092A\u0941\u0906\u0932 \u092C\u093F\u091B\u093E\u0928\u0947 \u0938\u0947 \u092A\u0939\u0932\u0947 \u0928\u093E\u0932\u0940 \u0938\u093E\u092B \u0915\u0930\u0947\u0902 \u0914\u0930 \u092B\u0930\u094D\u0936 \u0915\u094B \u0938\u0942\u0916\u093E \u0915\u0930\u0947\u0902\u0964"
      },
      {
        en: "Drop windward curtains at dusk while maintaining upper cross-ventilation to prevent moisture buildup.",
        hi: "\u0936\u093E\u092E \u0922\u0932\u0928\u0947 \u092A\u0930 \u0939\u0935\u093E \u0935\u093E\u0932\u0940 \u0926\u093F\u0936\u093E \u0915\u0947 \u092A\u0930\u094D\u0926\u0947 \u0917\u093F\u0930\u093E \u0926\u0947\u0902, \u0932\u0947\u0915\u093F\u0928 \u0928\u092E\u0940 \u092C\u093E\u0939\u0930 \u0928\u093F\u0915\u0932\u0928\u0947 \u0915\u0947 \u0932\u093F\u090F \u090A\u092A\u0930\u0940 \u0939\u0935\u093E \u0928\u093F\u0915\u093E\u0938\u0940 \u0916\u0941\u0932\u0940 \u0930\u0916\u0947\u0902\u0964"
      },
      {
        en: "Feed dry roughage together with clean fodder before nightfall to support natural body warmth.",
        hi: "\u0936\u0930\u0940\u0930 \u0915\u0940 \u092A\u094D\u0930\u093E\u0915\u0943\u0924\u093F\u0915 \u0917\u0930\u094D\u092E\u0940 \u092C\u0928\u093E\u090F \u0930\u0916\u0928\u0947 \u0915\u0947 \u0932\u093F\u090F \u0930\u093E\u0924 \u0938\u0947 \u092A\u0939\u0932\u0947 \u0938\u093E\u092B \u0938\u0942\u0916\u093E \u0935 \u0939\u0930\u093E \u091A\u093E\u0930\u093E \u0938\u0902\u0924\u0941\u0932\u093F\u0924 \u092E\u093E\u0924\u094D\u0930\u093E \u092E\u0947\u0902 \u0926\u0947\u0902\u0964"
      }
    ],
    reasonTemplate: {
      en: "Cold drafts and wet concrete drain energy from lactating and pregnant buffaloes and cows, increasing winter stress.",
      hi: "\u0920\u0902\u0921\u0940 \u0939\u0935\u093E \u0914\u0930 \u0917\u0940\u0932\u093E \u092A\u0915\u094D\u0915\u093E \u092B\u0930\u094D\u0936 \u0926\u0941\u0927\u093E\u0930\u0942 \u0935 \u0917\u0930\u094D\u092D\u0935\u0924\u0940 \u092D\u0948\u0902\u0938 \u0914\u0930 \u0917\u093E\u092F \u0915\u0940 \u090A\u0930\u094D\u091C\u093E \u0918\u091F\u093E\u0915\u0930 \u0936\u0940\u0924 \u0924\u0928\u093E\u0935 \u092C\u0922\u093C\u093E\u0924\u093E \u0939\u0948\u0964"
    },
    safetyNotes: {
      en: "SAFETY WARNING: Never feed moldy or spoiled stored fodder during shortages, and never burn waste inside enclosed animal sheds.",
      hi: "\u0938\u0941\u0930\u0915\u094D\u0937\u093E \u091A\u0947\u0924\u093E\u0935\u0928\u0940: \u0915\u092E\u0940 \u0939\u094B\u0928\u0947 \u092A\u0930 \u092D\u0940 \u0938\u0921\u093C\u093E \u092F\u093E \u092B\u092B\u0942\u0902\u0926 \u0932\u0917\u093E \u091A\u093E\u0930\u093E \u0928 \u0916\u093F\u0932\u093E\u090F\u0902 \u0914\u0930 \u092C\u0902\u0926 \u092C\u093E\u0921\u093C\u0947 \u092E\u0947\u0902 \u0915\u092D\u0940 \u0906\u0917 \u0928 \u091C\u0932\u093E\u090F\u0902\u0964"
    },
    fallbackAlternative: {
      en: "If straw is short, prioritize dry bedding strictly under lactating/pregnant animals and use dry crop stalks or clean gunny mats for others.",
      hi: "\u092F\u0926\u093F \u092A\u0941\u0906\u0932 \u0915\u092E \u0939\u0948, \u0924\u094B \u092A\u0939\u0932\u0947 \u0926\u0941\u0927\u093E\u0930\u0942/\u0917\u0930\u094D\u092D\u0935\u0924\u0940 \u092A\u0936\u0941\u0913\u0902 \u0915\u0947 \u0928\u0940\u091A\u0947 \u0938\u0942\u0916\u093E \u092C\u093F\u091B\u093E\u0935\u0928 \u0926\u0947\u0902 \u0914\u0930 \u0905\u0928\u094D\u092F \u0915\u0947 \u0932\u093F\u090F \u0938\u0942\u0916\u0947 \u0921\u0902\u0920\u0932 \u092F\u093E \u091C\u0942\u091F \u0915\u0940 \u091F\u093E\u091F \u092C\u093F\u091B\u093E\u090F\u0902\u0964"
    }
  },
  {
    ruleId: "KK-LIVE-SMALL-RUM-03",
    sourceReference: "ICAR-CIRG Small Ruminant Winter Management Advisory",
    category: "livestock",
    subjectKeys: ["goat", "sheep"],
    stagesOrVulnerabilities: ["young_calf", "pregnant", "lactating", "healthy_adult", "aged_sick"],
    conditions: ["frost_risk", "cold_wave", "dense_fog", "normal_winter"],
    regionApplicability: "Arid, Semi-Arid & Northern Winter Regions",
    baseRiskScore: 86,
    verifiedCalculationAvailable: true,
    visualGuideId: "small_ruminant_shelter",
    timingCategory: "before_sunset",
    perUnitNeed: {
      dryStrawKg: 10,
      coveringSheets: 0.25,
      fodderKg: 21,
      labourUnits: 0.15
    },
    recommendation: {
      en: "Raise goats and sheep off damp soil using wooden slats or thick dry straw, and block north/west night winds before sunset.",
      hi: "\u092C\u0915\u0930\u093F\u092F\u094B\u0902 \u0914\u0930 \u092D\u0947\u0921\u093C\u094B\u0902 \u0915\u094B \u0917\u0940\u0932\u0940 \u092E\u093F\u091F\u094D\u091F\u0940 \u0938\u0947 \u090A\u092A\u0930 \u0932\u0915\u0921\u093C\u0940 \u0915\u0947 \u0924\u0916\u094D\u0924 \u092F\u093E \u0938\u0942\u0916\u0947 \u092A\u0941\u0906\u0932 \u092A\u0930 \u0930\u0916\u0947\u0902 \u0914\u0930 \u0938\u0942\u0930\u094D\u092F\u093E\u0938\u094D\u0924 \u0938\u0947 \u092A\u0939\u0932\u0947 \u0909\u0924\u094D\u0924\u0930/\u092A\u0936\u094D\u091A\u093F\u092E \u0915\u0940 \u0920\u0902\u0921\u0940 \u0939\u0935\u093E \u0930\u094B\u0915\u0947\u0902\u0964"
    },
    actionSteps: [
      {
        en: "Keep kids and pregnant goats on raised dry bedding or slatted wooden platforms.",
        hi: "\u091B\u094B\u091F\u0947 \u092E\u0947\u092E\u0928\u094B\u0902 \u0914\u0930 \u0917\u0930\u094D\u092D\u0935\u0924\u0940 \u092C\u0915\u0930\u093F\u092F\u094B\u0902 \u0915\u094B \u0938\u0942\u0916\u0947 \u092C\u093F\u091B\u093E\u0935\u0928 \u092F\u093E \u090A\u0902\u091A\u0947 \u0932\u0915\u0921\u093C\u0940 \u0915\u0947 \u0924\u0916\u094D\u0924\u094B\u0902 \u092A\u0930 \u0930\u0916\u0947\u0902\u0964"
      },
      {
        en: "Wait until morning fog lifts and grass dries slightly before turning goats/sheep out to graze.",
        hi: "\u0938\u0941\u092C\u0939 \u0915\u093E \u0918\u0928\u093E \u0915\u094B\u0939\u0930\u093E \u091B\u0902\u091F\u0928\u0947 \u0914\u0930 \u0918\u093E\u0938 \u0915\u0940 \u0913\u0938 \u0938\u0942\u0916\u0928\u0947 \u0915\u0947 \u092C\u093E\u0926 \u0939\u0940 \u092C\u0915\u0930\u0940/\u092D\u0947\u0921\u093C \u0915\u094B \u092C\u093E\u0939\u0930 \u091A\u0930\u093E\u0928\u0947 \u0928\u093F\u0915\u093E\u0932\u0947\u0902\u0964"
      }
    ],
    reasonTemplate: {
      en: "Goats and sheep\u2014especially young kids and pregnant does/ewes\u2014are highly prone to chill from damp bedding and cold morning fog.",
      hi: "\u092C\u0915\u0930\u0940 \u0914\u0930 \u092D\u0947\u0921\u093C\u2014\u0916\u093E\u0938\u0915\u0930 \u091B\u094B\u091F\u0947 \u092E\u0947\u092E\u0928\u0947 \u0914\u0930 \u0917\u0930\u094D\u092D\u0935\u0924\u0940 \u092A\u0936\u0941\u2014\u0917\u0940\u0932\u0947 \u092C\u093F\u091B\u093E\u0935\u0928 \u0914\u0930 \u0938\u0941\u092C\u0939 \u0915\u0947 \u0920\u0902\u0921\u0947 \u0915\u094B\u0939\u0930\u0947 \u0938\u0947 \u091C\u0932\u094D\u0926\u0940 \u092C\u0940\u092E\u093E\u0930 \u092A\u0921\u093C\u0924\u0947 \u0939\u0948\u0902\u0964"
    },
    safetyNotes: {
      en: "SAFETY WARNING: Do not seal pens tightly without upper ventilation; keep kids off bare damp mud floors.",
      hi: "\u0938\u0941\u0930\u0915\u094D\u0937\u093E \u091A\u0947\u0924\u093E\u0935\u0928\u0940: \u092C\u093E\u0921\u093C\u0947 \u0915\u094B \u092C\u093F\u0928\u093E \u090A\u092A\u0930\u0940 \u0939\u0935\u093E \u0928\u093F\u0915\u093E\u0938\u0940 \u0915\u0947 \u092A\u0942\u0930\u0940 \u0924\u0930\u0939 \u092C\u0902\u0926 \u0928 \u0915\u0930\u0947\u0902 \u0914\u0930 \u092E\u0947\u092E\u0928\u094B\u0902 \u0915\u094B \u0938\u0940\u0927\u0947 \u0917\u0940\u0932\u0940 \u092E\u093F\u091F\u094D\u091F\u0940 \u092A\u0930 \u0928 \u0938\u0941\u0932\u093E\u090F\u0902\u0964"
    },
    fallbackAlternative: {
      en: "Use dry bamboo/wooden charpai frames with clean gunny sacks if straw stock is low.",
      hi: "\u092A\u0941\u0906\u0932 \u0915\u092E \u0939\u094B\u0928\u0947 \u092A\u0930 \u0938\u093E\u092B \u091C\u0942\u091F \u092C\u094B\u0930\u0947 \u092C\u093F\u091B\u0940 \u0932\u0915\u0921\u093C\u0940 \u0915\u0940 \u091A\u094C\u0915\u0940 \u092F\u093E \u092C\u093E\u0902\u0938 \u0915\u0940 \u091F\u091F\u094D\u091F\u0930 \u0915\u093E \u0909\u092A\u092F\u094B\u0917 \u0915\u0930\u0947\u0902\u0964"
    }
  },
  {
    ruleId: "KK-LIVE-POULTRY-04",
    sourceReference: "ICAR-CARI Backyard Poultry Winter Shed & Litter Management",
    category: "livestock",
    subjectKeys: ["poultry"],
    stagesOrVulnerabilities: ["young_calf", "healthy_adult", "aged_sick", "lactating", "pregnant"],
    conditions: ["frost_risk", "cold_wave", "dense_fog", "normal_winter"],
    regionApplicability: "Rural Backyard & Smallholder Poultry Units",
    baseRiskScore: 89,
    verifiedCalculationAvailable: true,
    visualGuideId: "poultry_shelter",
    timingCategory: "before_sunset",
    perUnitNeed: {
      dryStrawKg: 0.5,
      // dry husk / chopped straw litter per bird
      coveringSheets: 0.08,
      // burlap/gunny curtain around coop
      fodderKg: 0.8,
      // 7-day dry grain/feed buffer
      labourUnits: 0.03
    },
    recommendation: {
      en: "Spread dry husk or chopped straw litter 5\u20138 cm deep on poultry coop floor, lower gunny curtains before sunset leaving upper ventilation, and keep waterers clean and ice-free.",
      hi: "\u092E\u0941\u0930\u094D\u0917\u0940 \u0918\u0930 \u0915\u0947 \u092B\u0930\u094D\u0936 \u092A\u0930 5\u20138 \u0938\u0947\u092E\u0940 \u0938\u0942\u0916\u093E \u092D\u0942\u0938\u093E \u092F\u093E \u0915\u0924\u0930\u093E \u092A\u0941\u0906\u0932 \u092C\u093F\u091B\u093E\u090F\u0902, \u0938\u0942\u0930\u094D\u092F\u093E\u0938\u094D\u0924 \u0938\u0947 \u092A\u0939\u0932\u0947 \u091C\u0942\u091F \u0915\u0947 \u092A\u0930\u094D\u0926\u0947 \u0917\u093F\u0930\u093E\u0915\u0930 \u090A\u092A\u0930 \u0938\u0947 \u0939\u0935\u093E \u0928\u093F\u0915\u093E\u0938\u0940 \u0916\u0941\u0932\u0940 \u0930\u0916\u0947\u0902 \u0914\u0930 \u0938\u093E\u092B \u0917\u0941\u0928\u0917\u0941\u0928\u093E \u092A\u093E\u0928\u0940 \u0926\u0947\u0902\u0964"
    },
    actionSteps: [
      {
        en: "Keep chicks and backyard birds off damp mud with fresh dry rice husk or straw litter.",
        hi: "\u091A\u0942\u091C\u094B\u0902 \u0935 \u092E\u0941\u0930\u094D\u0917\u093F\u092F\u094B\u0902 \u0915\u094B \u0917\u0940\u0932\u0940 \u091C\u092E\u0940\u0928 \u0938\u0947 \u092C\u091A\u093E\u0928\u0947 \u0915\u0947 \u0932\u093F\u090F \u092B\u0930\u094D\u0936 \u092A\u0930 \u0938\u0942\u0916\u093E \u0927\u093E\u0928 \u0915\u093E \u092D\u0942\u0938\u093E \u092F\u093E \u092A\u0941\u0906\u0932 \u092C\u093F\u091B\u093E\u090F\u0902\u0964"
      },
      {
        en: "Drop gunny-bag curtains on windward coop wire mesh at 5:00 PM while keeping top 15 cm open.",
        hi: "\u0936\u093E\u092E 5:00 \u092C\u091C\u0947 \u0939\u0935\u093E \u0915\u0940 \u0926\u093F\u0936\u093E \u0935\u093E\u0932\u0940 \u091C\u093E\u0932\u0940 \u092A\u0930 \u092C\u094B\u0930\u0947 \u0915\u0947 \u092A\u0930\u094D\u0926\u0947 \u0932\u0917\u093E\u090F\u0902 \u0914\u0930 \u090A\u092A\u0930 15 \u0938\u0947\u092E\u0940 \u0939\u0935\u093E \u0928\u093F\u0915\u093E\u0938\u0940 \u091B\u094B\u0921\u093C\u0947\u0902\u0964"
      },
      {
        en: "Remove wet litter patches around drinkers every morning to prevent damp chill.",
        hi: "\u092A\u093E\u0928\u0940 \u0915\u0947 \u092C\u0930\u094D\u0924\u0928 \u0915\u0947 \u092A\u093E\u0938 \u0915\u093E \u0917\u0940\u0932\u093E \u092D\u0942\u0938\u093E \u0930\u094B\u091C \u0938\u0941\u092C\u0939 \u092C\u0926\u0932\u0947\u0902 \u0924\u093E\u0915\u093F \u0920\u0902\u0921 \u0935 \u0928\u092E\u0940 \u0928 \u092B\u0948\u0932\u0947\u0964"
      }
    ],
    reasonTemplate: {
      en: "Backyard birds and young chicks lose heat rapidly on damp floors and in night drafts during cold waves and fog.",
      hi: "\u0936\u0940\u0924\u0932\u0939\u0930 \u0914\u0930 \u0915\u094B\u0939\u0930\u0947 \u092E\u0947\u0902 \u0917\u0940\u0932\u0947 \u092B\u0930\u094D\u0936 \u0935 \u0920\u0902\u0921\u0940 \u0939\u0935\u093E \u0938\u0947 \u092E\u0941\u0930\u094D\u0917\u093F\u092F\u094B\u0902 \u0914\u0930 \u091A\u0942\u091C\u094B\u0902 \u0915\u093E \u0924\u093E\u092A\u092E\u093E\u0928 \u0924\u0947\u091C\u0940 \u0938\u0947 \u0917\u093F\u0930\u0924\u093E \u0939\u0948\u0964"
    },
    safetyNotes: {
      en: "SAFETY WARNING: Never place smoky coal or dung fires inside closed poultry coops\u2014ammonia and smoke cause fatal suffocation. Consult a local veterinarian if birds droop or stop feeding.",
      hi: "\u0938\u0941\u0930\u0915\u094D\u0937\u093E \u091A\u0947\u0924\u093E\u0935\u0928\u0940: \u092C\u0902\u0926 \u092E\u0941\u0930\u094D\u0917\u0940 \u0918\u0930 \u092E\u0947\u0902 \u0915\u092D\u0940 \u0927\u0941\u0906\u0902 \u092F\u093E \u0905\u0902\u0917\u0940\u0920\u0940 \u0928 \u091C\u0932\u093E\u090F\u0902\u2014\u0907\u0938\u0938\u0947 \u0926\u092E \u0918\u0941\u091F \u0938\u0915\u0924\u093E \u0939\u0948\u0964 \u092A\u0915\u094D\u0937\u0940 \u0938\u0941\u0938\u094D\u0924 \u0926\u093F\u0916\u0947\u0902 \u0924\u094B \u092A\u0936\u0941 \u091A\u093F\u0915\u093F\u0924\u094D\u0938\u0915 \u0915\u094B \u0926\u093F\u0916\u093E\u090F\u0902\u0964"
    },
    fallbackAlternative: {
      en: "Move chicks at night into a raised dry bamboo basket/box lined with clean dry husk and covered loosely with cotton/jute cloth.",
      hi: "\u0930\u093E\u0924 \u092E\u0947\u0902 \u091A\u0942\u091C\u094B\u0902 \u0915\u094B \u0938\u0942\u0916\u0947 \u092D\u0942\u0938\u0947 \u0938\u0947 \u092D\u0930\u0940 \u091F\u094B\u0915\u0930\u0940 \u092F\u093E \u092C\u0915\u094D\u0938\u0947 \u092E\u0947\u0902 \u0930\u0916\u0915\u0930 \u090A\u092A\u0930 \u0938\u0947 \u0938\u0942\u0924\u0940 \u0915\u092A\u0921\u093C\u093E/\u091C\u0942\u091F \u092C\u094B\u0930\u093E (\u0939\u0935\u093E \u0928\u093F\u0915\u093E\u0938\u0940 \u0915\u0947 \u0938\u093E\u0925) \u0922\u0915\u0947\u0902\u0964"
    }
  },
  // =========================================================
  // CROP RULES (Distinct crop + growth stage + weather logic)
  // =========================================================
  {
    ruleId: "KK-CROP-NURSERY-FROST-01",
    sourceReference: "ICAR Vegetable Nursery Cold & Frost Protection Advisory",
    category: "crop",
    subjectKeys: ["vegetable_nursery", "tomato", "chilli", "brinjal"],
    stagesOrVulnerabilities: ["sowing", "seedling", "early_growth"],
    conditions: ["frost_risk", "cold_wave"],
    regionApplicability: "North & Central India Rabi Vegetable Zones",
    baseRiskScore: 91,
    verifiedCalculationAvailable: true,
    visualGuideId: "nursery_cover",
    timingCategory: "before_sunset",
    perUnitNeed: {
      mulchKg: 600,
      // 150 kg per 0.25 acre raised nursery bed
      coveringSheets: 16,
      // 4 low-tunnel sheets per 0.25 acre
      labourUnits: 4
      // 1 person-day per 0.25 acre
    },
    recommendation: {
      en: "Erect low-tunnel night covers over nursery beds before sunset, mulch root rows, and open one side during sunny daytime hours.",
      hi: "\u0938\u0942\u0930\u094D\u092F\u093E\u0938\u094D\u0924 \u0938\u0947 \u092A\u0939\u0932\u0947 \u0928\u0930\u094D\u0938\u0930\u0940 \u0915\u094D\u092F\u093E\u0930\u093F\u092F\u094B\u0902 \u092A\u0930 \u0932\u094B-\u091F\u0928\u0932 \u0930\u093E\u0924 \u0915\u093E \u0915\u0935\u0930 \u0932\u0917\u093E\u090F\u0902, \u091C\u0921\u093C\u094B\u0902 \u0915\u0947 \u092C\u0940\u091A \u0938\u0942\u0916\u0940 \u092A\u0932\u0935\u093E\u0930 \u0921\u093E\u0932\u0947\u0902 \u0914\u0930 \u0926\u093F\u0928 \u092E\u0947\u0902 \u0927\u0942\u092A \u0928\u093F\u0915\u0932\u0928\u0947 \u092A\u0930 \u090F\u0915 \u0924\u0930\u092B \u0938\u0947 \u0916\u094B\u0932 \u0926\u0947\u0902\u0964"
    },
    actionSteps: [
      {
        en: "Bend flexible bamboo/stick arches 45\u201360 cm above seedling beds before 5:00 PM.",
        hi: "\u0936\u093E\u092E 5:00 \u092C\u091C\u0947 \u0938\u0947 \u092A\u0939\u0932\u0947 \u0915\u094D\u092F\u093E\u0930\u093F\u092F\u094B\u0902 \u0915\u0947 \u090A\u092A\u0930 \u092C\u093E\u0902\u0938/\u0932\u0915\u0921\u093C\u0940 \u0915\u0940 45\u201360 \u0938\u0947\u092E\u0940 \u090A\u0902\u091A\u0940 \u0915\u092E\u093E\u0928 \u0932\u0917\u093E\u090F\u0902\u0964"
      },
      {
        en: "Drape tarpaulin, poly-sheet, or jute cloth over arches without touching tender leaves, weighting edges with soil.",
        hi: "\u0915\u092E\u093E\u0928 \u092A\u0930 \u0924\u093F\u0930\u092A\u093E\u0932/\u092A\u0949\u0932\u0940\u0925\u0940\u0928 \u092F\u093E \u091C\u0942\u091F \u0915\u092A\u0921\u093C\u093E \u0907\u0938 \u0924\u0930\u0939 \u0921\u093E\u0932\u0947\u0902 \u0915\u093F \u0935\u0939 \u092A\u0924\u094D\u0924\u093F\u092F\u094B\u0902 \u0915\u094B \u0928 \u091B\u0941\u090F, \u0914\u0930 \u0915\u093F\u0928\u093E\u0930\u094B\u0902 \u092A\u0930 \u092E\u093F\u091F\u094D\u091F\u0940 \u0926\u092C\u093E \u0926\u0947\u0902\u0964"
      },
      {
        en: "Spread a thin dry mulch layer between rows; uncover during sunlit daytime (10 AM\u20133 PM) for airflow.",
        hi: "\u0915\u0924\u093E\u0930\u094B\u0902 \u0915\u0947 \u092C\u0940\u091A \u0939\u0932\u094D\u0915\u0940 \u0938\u0942\u0916\u0940 \u092A\u0932\u0935\u093E\u0930 \u092C\u093F\u091B\u093E\u090F\u0902 \u0914\u0930 \u0926\u093F\u0928 \u092E\u0947\u0902 \u0927\u0942\u092A (\u0938\u0941\u092C\u0939 10 \u0938\u0947 \u0926\u094B\u092A\u0939\u0930 3 \u092C\u091C\u0947) \u0915\u0947 \u0938\u092E\u092F \u0939\u0935\u093E \u0915\u0947 \u0932\u093F\u090F \u0915\u0935\u0930 \u0916\u094B\u0932\u0947\u0902\u0964"
      }
    ],
    reasonTemplate: {
      en: "Tender vegetable seedlings have shallow roots and exposed growing tips vulnerable to overnight frost and cold winds.",
      hi: "\u0938\u092C\u094D\u091C\u0940 \u0915\u0940 \u0915\u094B\u092E\u0932 \u0928\u0930\u094D\u0938\u0930\u0940 \u0915\u0940 \u091C\u0921\u093C\u0947\u0902 \u0909\u0925\u0932\u0940 \u0939\u094B\u0924\u0940 \u0939\u0948\u0902 \u0914\u0930 \u090A\u092A\u0930\u0940 \u0905\u0902\u0915\u0941\u0930 \u0930\u093E\u0924 \u0915\u0947 \u092A\u093E\u0932\u0947 \u0935 \u0920\u0902\u0921\u0940 \u0939\u0935\u093E \u0938\u0947 \u0938\u092C\u0938\u0947 \u092A\u0939\u0932\u0947 \u091D\u0941\u0932\u0938\u0924\u0947 \u0939\u0948\u0902\u0964"
    },
    safetyNotes: {
      en: 'SAFETY NOTE: Always open covers during sunny daytime to avoid excess heat/fungal humidity. Do not spray unverified "frost-proof" chemicals.',
      hi: "\u0938\u0941\u0930\u0915\u094D\u0937\u093E \u091A\u0947\u0924\u093E\u0935\u0928\u0940: \u0926\u093F\u0928 \u0915\u0940 \u0927\u0942\u092A \u092E\u0947\u0902 \u0915\u0935\u0930 \u091C\u0930\u0942\u0930 \u0916\u094B\u0932\u0947\u0902 \u0924\u093E\u0915\u093F \u0905\u0927\u093F\u0915 \u0928\u092E\u0940 \u0938\u0947 \u0938\u0921\u093C\u0928 \u0928 \u0939\u094B\u0964 \u0915\u093F\u0938\u0940 \u092D\u0940 \u0905\u092A\u094D\u0930\u092E\u093E\u0923\u093F\u0924 \u0930\u0938\u093E\u092F\u0928 \u0915\u093E \u091B\u093F\u0921\u093C\u0915\u093E\u0935 \u0928 \u0915\u0930\u0947\u0902\u0964"
    },
    fallbackAlternative: {
      en: "If tarpaulin sheets are short, build slanted paddy-straw thatch screens (tattis) along the north-west side of nursery beds.",
      hi: "\u092F\u0926\u093F \u0924\u093F\u0930\u092A\u093E\u0932 \u0915\u092E \u0939\u0948\u0902, \u0924\u094B \u0928\u0930\u094D\u0938\u0930\u0940 \u0915\u094D\u092F\u093E\u0930\u093F\u092F\u094B\u0902 \u0915\u0940 \u0909\u0924\u094D\u0924\u0930-\u092A\u0936\u094D\u091A\u093F\u092E \u0926\u093F\u0936\u093E \u092E\u0947\u0902 \u092A\u0941\u0906\u0932 \u092F\u093E \u0938\u0930\u0915\u0902\u0921\u0947 \u0915\u0940 \u091D\u0941\u0915\u0940 \u0939\u0941\u0908 \u091F\u091F\u094D\u091F\u0940 (\u091F\u093E\u091F) \u0916\u0921\u093C\u0940 \u0915\u0930\u0947\u0902\u0964"
    }
  },
  {
    ruleId: "KK-CROP-NURSERY-FOG-02",
    sourceReference: "KVK Protected Nursery Winter Fog Management Guidelines",
    category: "crop",
    subjectKeys: ["vegetable_nursery", "tomato", "chilli", "brinjal", "cauliflower", "pea"],
    stagesOrVulnerabilities: ["sowing", "seedling", "early_growth", "vegetative"],
    conditions: ["dense_fog", "normal_winter"],
    regionApplicability: "Indo-Gangetic Plains",
    baseRiskScore: 70,
    verifiedCalculationAvailable: true,
    visualGuideId: "fog_inspection",
    timingCategory: "morning",
    perUnitNeed: {
      mulchKg: 400,
      coveringSheets: 8,
      labourUnits: 2
    },
    recommendation: {
      en: "Keep root zones lightly mulched, ensure raised-bed drainage during persistent fog, and inspect seedlings each morning for damping-off.",
      hi: "\u0932\u0917\u093E\u0924\u093E\u0930 \u0915\u094B\u0939\u0930\u0947 \u092E\u0947\u0902 \u091C\u0921\u093C\u094B\u0902 \u0915\u0947 \u092A\u093E\u0938 \u0939\u0932\u094D\u0915\u0940 \u092A\u0932\u0935\u093E\u0930 \u0930\u0916\u0947\u0902, \u0909\u0920\u0940 \u0939\u0941\u0908 \u0915\u094D\u092F\u093E\u0930\u093F\u092F\u094B\u0902 \u092E\u0947\u0902 \u091C\u0932 \u0928\u093F\u0915\u093E\u0938\u0940 \u0938\u093E\u092B \u0930\u0916\u0947\u0902 \u0914\u0930 \u0938\u0941\u092C\u0939 \u092A\u094C\u0927\u094B\u0902 \u0915\u0947 \u0924\u0928\u0947 \u0915\u0940 \u091C\u093E\u0902\u091A \u0915\u0930\u0947\u0902\u0964"
    },
    actionSteps: [
      {
        en: "Clear standing water in nursery furrows so cold fog moisture does not rot seedling stems.",
        hi: "\u0928\u0930\u094D\u0938\u0930\u0940 \u0928\u093E\u0932\u093F\u092F\u094B\u0902 \u0938\u0947 \u0905\u0924\u093F\u0930\u093F\u0915\u094D\u0924 \u092A\u093E\u0928\u0940 \u0928\u093F\u0915\u093E\u0932 \u0926\u0947\u0902 \u0924\u093E\u0915\u093F \u0920\u0902\u0921\u0947 \u0915\u094B\u0939\u0930\u0947 \u092E\u0947\u0902 \u0924\u0928\u093E \u0917\u0932\u0928 \u0928 \u092C\u0922\u093C\u0947\u0964"
      },
      {
        en: "Shield the windward edge of beds with thatch or gunny strips during cold foggy afternoons.",
        hi: "\u0920\u0902\u0921\u0947 \u0915\u094B\u0939\u0930\u0947 \u0915\u0947 \u0926\u094C\u0930\u093E\u0928 \u0939\u0935\u093E \u0906\u0928\u0947 \u0935\u093E\u0932\u0940 \u0926\u093F\u0936\u093E \u0938\u0947 \u0915\u094D\u092F\u093E\u0930\u093F\u092F\u094B\u0902 \u0915\u0947 \u0915\u093F\u0928\u093E\u0930\u094B\u0902 \u0915\u094B \u091C\u0942\u091F \u092F\u093E \u092A\u0941\u0906\u0932 \u0938\u0947 \u0922\u093E\u0932 \u0926\u0947\u0902\u0964"
      }
    ],
    reasonTemplate: {
      en: "Persistent dense fog keeps soil cold and humid, slowing seedling growth and encouraging stem rot if over-watered.",
      hi: "\u0932\u0917\u093E\u0924\u093E\u0930 \u0918\u0928\u093E \u0915\u094B\u0939\u0930\u093E \u092E\u093F\u091F\u094D\u091F\u0940 \u0915\u094B \u0920\u0902\u0921\u093E \u0935 \u0905\u0927\u093F\u0915 \u0928\u092E \u0930\u0916\u0924\u093E \u0939\u0948, \u091C\u093F\u0938\u0938\u0947 \u092A\u094C\u0927\u094B\u0902 \u0915\u0940 \u092C\u0922\u093C\u0935\u093E\u0930 \u0930\u0941\u0915\u0924\u0940 \u0939\u0948 \u0914\u0930 \u0917\u0932\u0928 \u0915\u093E \u0916\u0924\u0930\u093E \u092C\u0922\u093C\u0924\u093E \u0939\u0948\u0964"
    },
    safetyNotes: {
      en: "SAFETY NOTE: Avoid heavy evening watering during dense fog. Remove any rotted seedlings early and consult KVK if yellowing spreads.",
      hi: "\u0938\u0941\u0930\u0915\u094D\u0937\u093E \u091A\u0947\u0924\u093E\u0935\u0928\u0940: \u0918\u0928\u0947 \u0915\u094B\u0939\u0930\u0947 \u092E\u0947\u0902 \u0936\u093E\u092E \u0915\u094B \u092D\u093E\u0930\u0940 \u0938\u093F\u0902\u091A\u093E\u0908 \u0928 \u0915\u0930\u0947\u0902\u0964 \u0917\u0932\u0947 \u0939\u0941\u090F \u092A\u094C\u0927\u0947 \u0905\u0932\u0917 \u0915\u0930\u0947\u0902 \u0914\u0930 \u0932\u0915\u094D\u0937\u0923 \u092C\u0922\u093C\u0928\u0947 \u092A\u0930 KVK \u0938\u0947 \u0938\u0932\u093E\u0939 \u0932\u0947\u0902\u0964"
    },
    fallbackAlternative: {
      en: "Use dry leaf litter or chopped straw along bed shoulders if commercial mulch sheets are unavailable.",
      hi: "\u092C\u093E\u091C\u093E\u0930 \u0915\u0940 \u092E\u0932\u094D\u091A \u0928 \u0939\u094B\u0928\u0947 \u092A\u0930 \u0915\u094D\u092F\u093E\u0930\u0940 \u0915\u0947 \u0915\u093F\u0928\u093E\u0930\u094B\u0902 \u092A\u0930 \u0938\u0942\u0916\u0940 \u092A\u0924\u094D\u0924\u093F\u092F\u093E\u0902 \u092F\u093E \u0915\u0924\u0930\u093E \u0939\u0941\u0906 \u092A\u0941\u0906\u0932 \u092C\u093F\u091B\u093E\u090F\u0902\u0964"
    }
  },
  {
    ruleId: "KK-CROP-MUSTARD-FLOWER-01",
    sourceReference: "ICAR-DRMR Mustard Frost & Cold Wave Management Advisory",
    category: "crop",
    subjectKeys: ["mustard"],
    stagesOrVulnerabilities: ["flowering", "fruiting", "pod_grain_filling"],
    conditions: ["frost_risk", "cold_wave"],
    regionApplicability: "Rajasthan, Haryana, Punjab, UP, MP & Bihar Rabi Belt",
    baseRiskScore: 84,
    verifiedCalculationAvailable: true,
    visualGuideId: "mustard_irrigation",
    timingCategory: "before_sunset",
    perUnitNeed: {
      labourUnits: 1
      // light evening irrigation & bund check per acre
    },
    recommendation: {
      en: "Give light evening irrigation to flowering/podding mustard when frost is forecast, and maintain north-west bund windbreaks.",
      hi: "\u092A\u093E\u0932\u0947 \u0915\u0947 \u092A\u0942\u0930\u094D\u0935\u093E\u0928\u0941\u092E\u093E\u0928 \u092A\u0930 \u092B\u0942\u0932 \u0914\u0930 \u092B\u0932\u0940 \u0905\u0935\u0938\u094D\u0925\u093E \u0935\u093E\u0932\u0940 \u0938\u0930\u0938\u094B\u0902 \u092E\u0947\u0902 \u0936\u093E\u092E \u0915\u094B \u0939\u0932\u094D\u0915\u0940 \u0938\u093F\u0902\u091A\u093E\u0908 \u0915\u0930\u0947\u0902 \u0914\u0930 \u0909\u0924\u094D\u0924\u0930-\u092A\u0936\u094D\u091A\u093F\u092E \u092E\u0947\u0921\u093C \u092A\u0930 \u0939\u0935\u093E-\u0930\u094B\u0927\u0940 \u092C\u091A\u093E\u0935 \u091C\u093E\u0902\u091A\u0947\u0902\u0964"
    },
    actionSteps: [
      {
        en: "If irrigation is available and soil is dry, apply a light evening irrigation before dusk (avoid standing water).",
        hi: "\u092F\u0926\u093F \u0938\u093F\u0902\u091A\u093E\u0908 \u0909\u092A\u0932\u092C\u094D\u0927 \u0939\u0948 \u0914\u0930 \u0916\u0947\u0924 \u0938\u0942\u0916\u093E \u0939\u0948, \u0924\u094B \u0936\u093E\u092E \u0922\u0932\u0928\u0947 \u0938\u0947 \u092A\u0939\u0932\u0947 \u0939\u0932\u094D\u0915\u0940 \u0938\u093F\u0902\u091A\u093E\u0908 \u0915\u0930\u0947\u0902 (\u0916\u0947\u0924 \u092E\u0947\u0902 \u092A\u093E\u0928\u0940 \u0928 \u092D\u0930\u0928\u0947 \u0926\u0947\u0902)\u0964"
      },
      {
        en: "Moist topsoil releases stored daytime warmth slowly through the coldest 2 AM\u20136 AM window.",
        hi: "\u0928\u092E \u090A\u092A\u0930\u0940 \u092E\u093F\u091F\u094D\u091F\u0940 \u0926\u093F\u0928 \u0915\u0940 \u0917\u0930\u094D\u092E\u0940 \u0915\u094B \u0930\u093E\u0924 2 \u0938\u0947 \u0938\u0941\u092C\u0939 6 \u092C\u091C\u0947 \u0915\u0947 \u092C\u0940\u091A \u0927\u0940\u0930\u0947-\u0927\u0940\u0930\u0947 \u091B\u094B\u0921\u093C\u0915\u0930 \u092B\u0938\u0932 \u0915\u094B \u0920\u0902\u0921 \u0938\u0947 \u0930\u093E\u0939\u0924 \u0926\u0947\u0924\u0940 \u0939\u0948\u0964"
      },
      {
        en: "Inspect flower clusters and young green pods after sunrise for browning or cold curling.",
        hi: "\u0938\u0942\u0930\u094D\u092F\u094B\u0926\u092F \u0915\u0947 \u092C\u093E\u0926 \u092B\u0942\u0932\u094B\u0902 \u0914\u0930 \u0928\u0908 \u092B\u0932\u093F\u092F\u094B\u0902 \u092E\u0947\u0902 \u0938\u093F\u0915\u0941\u0921\u093C\u0928 \u092F\u093E \u092D\u0942\u0930\u0947\u092A\u0928 \u0915\u0940 \u091C\u093E\u0902\u091A \u0915\u0930\u0947\u0902\u0964"
      }
    ],
    reasonTemplate: {
      en: "Mustard in flowering and early pod-filling is far more cold-sensitive than vegetative mustard during calm clear frost nights.",
      hi: "\u092B\u0942\u0932 \u0906\u0928\u0947 \u0914\u0930 \u092B\u0932\u0940 \u092D\u0930\u0928\u0947 \u0915\u0940 \u0905\u0935\u0938\u094D\u0925\u093E \u092E\u0947\u0902 \u0938\u0930\u0938\u094B\u0902 \u0936\u093E\u0902\u0924 \u0935 \u0938\u093E\u092B \u092A\u093E\u0932\u0947 \u0935\u093E\u0932\u0940 \u0930\u093E\u0924\u094B\u0902 \u092E\u0947\u0902 \u0938\u092C\u0938\u0947 \u0905\u0927\u093F\u0915 \u0938\u0902\u0935\u0947\u0926\u0928\u0936\u0940\u0932 \u0939\u094B\u0924\u0940 \u0939\u0948\u0964"
    },
    safetyNotes: {
      en: "ADVISORY NOTE: Light irrigation moderates field air temperature but does not guarantee total frost immunity. Never flood-irrigate tall flowering mustard.",
      hi: "\u0938\u0932\u093E\u0939 \u0928\u094B\u091F: \u0939\u0932\u094D\u0915\u0940 \u0938\u093F\u0902\u091A\u093E\u0908 \u092A\u093E\u0932\u0947 \u0915\u093E \u0905\u0938\u0930 \u0915\u092E \u0915\u0930\u0928\u0947 \u092E\u0947\u0902 \u092E\u0926\u0926 \u0915\u0930\u0924\u0940 \u0939\u0948, \u092A\u0930\u0902\u0924\u0941 \u092A\u0942\u0930\u094D\u0923 \u0938\u0941\u0930\u0915\u094D\u0937\u093E \u0915\u0940 \u0917\u093E\u0930\u0902\u091F\u0940 \u0928\u0939\u0940\u0902 \u0926\u0947\u0924\u0940\u0964 \u0916\u0921\u093C\u0940 \u0938\u0930\u0938\u094B\u0902 \u092E\u0947\u0902 \u092D\u093E\u0930\u0940 \u092A\u093E\u0928\u0940 \u0928 \u092D\u0930\u0947\u0902\u0964"
    },
    fallbackAlternative: {
      en: "If no irrigation is available, erect dry stalk windbreaks along north/west field bunds and prioritize straw/covers for nurseries & livestock rather than open mustard acres.",
      hi: "\u092F\u0926\u093F \u0938\u093F\u0902\u091A\u093E\u0908 \u0909\u092A\u0932\u092C\u094D\u0927 \u0928\u0939\u0940\u0902 \u0939\u0948, \u0924\u094B \u0909\u0924\u094D\u0924\u0930/\u092A\u0936\u094D\u091A\u093F\u092E \u092E\u0947\u0921\u093C \u092A\u0930 \u0938\u0942\u0916\u0947 \u0921\u0902\u0920\u0932\u094B\u0902 \u0915\u0940 \u0906\u0921\u093C \u0932\u0917\u093E\u090F\u0902 \u0914\u0930 \u092A\u0941\u0906\u0932/\u0924\u093F\u0930\u092A\u093E\u0932 \u0915\u094B \u0928\u0930\u094D\u0938\u0930\u0940 \u0935 \u092A\u0936\u0941\u0913\u0902 \u0915\u0947 \u0932\u093F\u090F \u092C\u091A\u093E\u090F\u0902\u0964"
    }
  },
  {
    ruleId: "KK-CROP-MUSTARD-GENERAL-02",
    sourceReference: "ICAR-DRMR Rabi Mustard Field Preparedness Guidelines",
    category: "crop",
    subjectKeys: ["mustard"],
    stagesOrVulnerabilities: ["sowing", "seedling", "early_growth", "vegetative", "maturity"],
    conditions: ["normal_winter", "dense_fog", "frost_risk", "cold_wave"],
    regionApplicability: "Northern & Central India Mustard Regions",
    baseRiskScore: 54,
    verifiedCalculationAvailable: false,
    visualGuideId: "fog_inspection",
    timingCategory: "morning",
    recommendation: {
      en: "Inspect open-field vegetative or maturing mustard at dawn, clear waterlogging channels during fog, and conserve straw/covers for nursery & livestock.",
      hi: "\u0935\u093E\u0928\u0938\u094D\u092A\u0924\u093F\u0915 \u092F\u093E \u092A\u0915\u0924\u0940 \u0938\u0930\u0938\u094B\u0902 \u0915\u093E \u0938\u0941\u092C\u0939 \u0928\u093F\u0930\u0940\u0915\u094D\u0937\u0923 \u0915\u0930\u0947\u0902, \u0915\u094B\u0939\u0930\u0947 \u092E\u0947\u0902 \u091C\u0932 \u0928\u093F\u0915\u093E\u0938\u0940 \u0938\u093E\u092B \u0930\u0916\u0947\u0902 \u0914\u0930 \u092A\u0941\u0906\u0932 \u0935 \u0924\u093F\u0930\u092A\u093E\u0932 \u0928\u0930\u094D\u0938\u0930\u0940 \u0935 \u092A\u0936\u0941\u0913\u0902 \u0915\u0947 \u0932\u093F\u090F \u0938\u0941\u0930\u0915\u094D\u0937\u093F\u0924 \u0930\u0916\u0947\u0902\u0964"
    },
    actionSteps: [
      {
        en: "Check outer field rows after morning fog clears for white rust spots or aphid clusters on tender shoots.",
        hi: "\u0938\u0941\u092C\u0939 \u0915\u093E \u0915\u094B\u0939\u0930\u093E \u091B\u0902\u091F\u0928\u0947 \u0915\u0947 \u092C\u093E\u0926 \u0916\u0947\u0924 \u0915\u0947 \u0915\u093F\u0928\u093E\u0930\u094B\u0902 \u092A\u0930 \u0938\u092B\u0947\u0926 \u0930\u0924\u0941\u0906 \u092F\u093E \u092E\u093E\u0939\u0942 (\u091A\u0947\u092A\u093E) \u0915\u0940 \u0928\u093F\u0917\u0930\u093E\u0928\u0940 \u0915\u0930\u0947\u0902\u0964"
      },
      {
        en: "Keep field drainage clear; do not divert scarce straw or tarpaulin sheets to open vegetative mustard.",
        hi: "\u091C\u0932 \u0928\u093F\u0915\u093E\u0938\u0940 \u0938\u093E\u092B \u0930\u0916\u0947\u0902; \u0938\u0940\u092E\u093F\u0924 \u092A\u0941\u0906\u0932 \u092F\u093E \u0924\u093F\u0930\u092A\u093E\u0932 \u0915\u094B \u0916\u0941\u0932\u0947 \u0938\u0930\u0938\u094B\u0902 \u0916\u0947\u0924 \u092E\u0947\u0902 \u0916\u0930\u094D\u091A \u0928 \u0915\u0930\u0947\u0902\u0964"
      }
    ],
    reasonTemplate: {
      en: "Vegetative and near-maturity mustard tolerates cool weather better than flowering mustard, while persistent fog mainly raises moisture/pest watch needs.",
      hi: "\u0935\u093E\u0928\u0938\u094D\u092A\u0924\u093F\u0915 \u0914\u0930 \u092A\u0915\u0928\u0947 \u0915\u0947 \u0915\u0930\u0940\u092C \u0938\u0930\u0938\u094B\u0902 \u0920\u0902\u0921 \u0915\u094B \u092C\u0947\u0939\u0924\u0930 \u0938\u0939\u0924\u0940 \u0939\u0948, \u091C\u092C\u0915\u093F \u0918\u0928\u0947 \u0915\u094B\u0939\u0930\u0947 \u092E\u0947\u0902 \u092E\u0941\u0916\u094D\u092F \u0927\u094D\u092F\u093E\u0928 \u0928\u092E\u0940 \u0935 \u0915\u0940\u091F \u0928\u093F\u0917\u0930\u093E\u0928\u0940 \u092A\u0930 \u0939\u094B\u0928\u093E \u091A\u093E\u0939\u093F\u090F\u0964"
    },
    safetyNotes: {
      en: "VERIFICATION NOTE: Open-acre tarpaulin or straw covering is impractical per acre; consult your local KVK before any foliar spray.",
      hi: "\u0938\u0924\u094D\u092F\u093E\u092A\u0928 \u0928\u094B\u091F: \u092A\u0942\u0930\u0947 \u0938\u0930\u0938\u094B\u0902 \u0916\u0947\u0924 \u0915\u094B \u092A\u0941\u0906\u0932/\u0924\u093F\u0930\u092A\u093E\u0932 \u0938\u0947 \u0922\u0915\u0928\u093E \u0935\u094D\u092F\u093E\u0935\u0939\u093E\u0930\u093F\u0915 \u0928\u0939\u0940\u0902 \u0939\u0948; \u0915\u093F\u0938\u0940 \u092D\u0940 \u091B\u093F\u0921\u093C\u0915\u093E\u0935 \u0938\u0947 \u092A\u0939\u0932\u0947 KVK \u0938\u0947 \u092A\u0942\u091B\u0947\u0902\u0964"
    },
    fallbackAlternative: {
      en: "Focus zero-cost morning monitoring and bund drainage clearing.",
      hi: "\u092C\u093F\u0928\u093E \u0915\u093F\u0938\u0940 \u0916\u0930\u094D\u091A \u0915\u0947 \u0938\u0941\u092C\u0939 \u0916\u0947\u0924 \u0915\u0940 \u0928\u093F\u0917\u0930\u093E\u0928\u0940 \u0914\u0930 \u092E\u0947\u0921\u093C \u0938\u092B\u093E\u0908 \u092A\u0930 \u0927\u094D\u092F\u093E\u0928 \u0926\u0947\u0902\u0964"
    }
  },
  {
    ruleId: "KK-CROP-POTATO-FROST-01",
    sourceReference: "ICAR-CPRI Potato Frost & Earthing-Up Advisory",
    category: "crop",
    subjectKeys: ["potato"],
    stagesOrVulnerabilities: ["sowing", "seedling", "early_growth", "vegetative", "flowering", "fruiting", "pod_grain_filling"],
    conditions: ["frost_risk", "cold_wave", "dense_fog", "normal_winter"],
    regionApplicability: "Indo-Gangetic & Sub-Himalayan Potato Belt",
    baseRiskScore: 86,
    verifiedCalculationAvailable: true,
    visualGuideId: "potato_ridge_mulch",
    timingCategory: "before_sunset",
    perUnitNeed: {
      mulchKg: 300,
      // exposed border ridge mulch per acre
      labourUnits: 1.5
    },
    recommendation: {
      en: "Earth up soil firmly over exposed tubers, run shallow furrow moisture before forecast frost nights, and mulch exposed border ridges.",
      hi: "\u0916\u0941\u0932\u0947 \u0915\u0902\u0926\u094B\u0902 \u092A\u0930 \u092E\u0947\u0921\u093C \u0915\u0940 \u092E\u093F\u091F\u094D\u091F\u0940 \u0905\u091A\u094D\u091B\u0940 \u0924\u0930\u0939 \u091A\u0922\u093C\u093E\u090F\u0902, \u092A\u093E\u0932\u0947 \u0915\u0940 \u0930\u093E\u0924 \u0938\u0947 \u092A\u0939\u0932\u0947 \u0928\u093E\u0932\u093F\u092F\u094B\u0902 \u092E\u0947\u0902 \u0939\u0932\u094D\u0915\u0940 \u0928\u092E\u0940 \u0926\u0947\u0902 \u0914\u0930 \u092C\u093E\u0939\u0930\u0940 \u092E\u0947\u0921\u093C\u094B\u0902 \u092A\u0930 \u0938\u0942\u0916\u0940 \u092A\u0932\u0935\u093E\u0930 \u092C\u093F\u091B\u093E\u090F\u0902\u0964"
    },
    actionSteps: [
      {
        en: "Repair thin or cracked ridges so developing tubers remain covered by 8\u201310 cm of soil.",
        hi: "\u091F\u0942\u091F\u0940 \u092F\u093E \u092A\u0924\u0932\u0940 \u092E\u0947\u0921\u093C\u094B\u0902 \u092A\u0930 \u092E\u093F\u091F\u094D\u091F\u0940 \u091A\u0922\u093C\u093E\u090F\u0902 \u0924\u093E\u0915\u093F \u0915\u0902\u0926 \u0915\u092E \u0938\u0947 \u0915\u092E 8\u201310 \u0938\u0947\u092E\u0940 \u092E\u093F\u091F\u094D\u091F\u0940 \u0938\u0947 \u0922\u0915\u0947 \u0930\u0939\u0947\u0902\u0964"
      },
      {
        en: "Apply shallow furrow irrigation (half-ridge level only) before clear frost nights when irrigation is available.",
        hi: "\u092A\u093E\u0932\u0947 \u0915\u0940 \u0938\u093E\u092B \u0930\u093E\u0924 \u0938\u0947 \u092A\u0939\u0932\u0947 \u0938\u093F\u0902\u091A\u093E\u0908 \u0938\u0941\u0935\u093F\u0927\u093E \u0939\u094B\u0928\u0947 \u092A\u0930 \u0928\u093E\u0932\u093F\u092F\u094B\u0902 \u092E\u0947\u0902 \u0915\u0947\u0935\u0932 \u0906\u0927\u0940 \u092E\u0947\u0921\u093C \u0924\u0915 \u0939\u0932\u094D\u0915\u093E \u092A\u093E\u0928\u0940 \u0926\u0947\u0902\u0964"
      },
      {
        en: "Place dry straw mulch along windward border ridges; inspect foliage early morning during fog for late blight spots.",
        hi: "\u0939\u0935\u093E \u0935\u093E\u0932\u0940 \u092C\u093E\u0939\u0930\u0940 \u092E\u0947\u0921\u093C\u094B\u0902 \u092A\u0930 \u0938\u0942\u0916\u093E \u092A\u0941\u0906\u0932 \u092C\u093F\u091B\u093E\u090F\u0902 \u0914\u0930 \u0915\u094B\u0939\u0930\u0947 \u092E\u0947\u0902 \u0938\u0941\u092C\u0939 \u092A\u0924\u094D\u0924\u093F\u092F\u094B\u0902 \u092A\u0930 \u091D\u0941\u0932\u0938\u093E \u0932\u0915\u094D\u0937\u0923 \u091C\u093E\u0902\u091A\u0947\u0902\u0964"
      }
    ],
    reasonTemplate: {
      en: "Potato foliage collapses quickly under sub-4\xB0C frost and exposed tubers turn cold-damaged if ridges are thin or dry.",
      hi: "4\xB0C \u0938\u0947 \u0915\u092E \u092A\u093E\u0932\u0947 \u092E\u0947\u0902 \u0906\u0932\u0942 \u0915\u0940 \u092A\u0924\u094D\u0924\u093F\u092F\u093E\u0902 \u091C\u0932\u094D\u0926\u0940 \u091D\u0941\u0932\u0938\u0924\u0940 \u0939\u0948\u0902 \u0914\u0930 \u0938\u0942\u0916\u0940 \u092F\u093E \u092A\u0924\u0932\u0940 \u092E\u0947\u0921\u093C\u094B\u0902 \u092E\u0947\u0902 \u0915\u0902\u0926\u094B\u0902 \u0915\u094B \u0928\u0941\u0915\u0938\u093E\u0928 \u092A\u0939\u0941\u0902\u091A \u0938\u0915\u0924\u093E \u0939\u0948\u0964"
    },
    safetyNotes: {
      en: "SAFETY WARNING: Never flood over ridge tops during persistent fog\u2014waterlogged tubers rot quickly. Consult KVK before fungicide use.",
      hi: "\u0938\u0941\u0930\u0915\u094D\u0937\u093E \u091A\u0947\u0924\u093E\u0935\u0928\u0940: \u0932\u0917\u093E\u0924\u093E\u0930 \u0915\u094B\u0939\u0930\u0947 \u092E\u0947\u0902 \u092E\u0947\u0921\u093C\u094B\u0902 \u0915\u0947 \u090A\u092A\u0930 \u092A\u093E\u0928\u0940 \u0928 \u092D\u0930\u0947\u0902\u2014\u091C\u0932\u092D\u0930\u093E\u0935 \u0938\u0947 \u0915\u0902\u0926 \u0938\u0921\u093C \u0938\u0915\u0924\u0947 \u0939\u0948\u0902\u0964 \u0926\u0935\u093E \u0938\u0947 \u092A\u0939\u0932\u0947 KVK \u0938\u0947 \u0938\u0932\u093E\u0939 \u0932\u0947\u0902\u0964"
    },
    fallbackAlternative: {
      en: "If mulch is unavailable, prioritize earthing-up border rows thoroughly and applying light furrow moisture where water is available.",
      hi: "\u092F\u0926\u093F \u092E\u0932\u094D\u091A \u0909\u092A\u0932\u092C\u094D\u0927 \u0928\u0939\u0940\u0902 \u0939\u0948, \u0924\u094B \u092C\u093E\u0939\u0930\u0940 \u092E\u0947\u0921\u093C\u094B\u0902 \u092A\u0930 \u092E\u093F\u091F\u094D\u091F\u0940 \u091A\u0922\u093C\u093E\u0928\u0947 \u0914\u0930 \u0939\u0932\u094D\u0915\u0940 \u0928\u093E\u0932\u0940 \u0938\u093F\u0902\u091A\u093E\u0908 \u0915\u094B \u092A\u094D\u0930\u093E\u0925\u092E\u093F\u0915\u0924\u093E \u0926\u0947\u0902\u0964"
    }
  },
  {
    ruleId: "KK-CROP-WHEAT-WINTER-01",
    sourceReference: "ICAR-IIWBR Wheat Cold & Crown Root Advisory",
    category: "crop",
    subjectKeys: ["wheat"],
    stagesOrVulnerabilities: ["sowing", "seedling", "early_growth", "vegetative", "flowering", "fruiting", "pod_grain_filling", "maturity"],
    conditions: ["normal_winter", "dense_fog", "frost_risk", "cold_wave"],
    regionApplicability: "North-West & North-East Plain Zone",
    baseRiskScore: 38,
    verifiedCalculationAvailable: false,
    visualGuideId: "wheat_winter_care",
    timingCategory: "morning",
    recommendation: {
      en: "Keep wheat on scheduled critical-stage irrigation without ponding; save dry straw and tarpaulins for nurseries and livestock.",
      hi: "\u0917\u0947\u0939\u0942\u0902 \u092E\u0947\u0902 \u091C\u0932\u092D\u0930\u093E\u0935 \u0915\u0947 \u092C\u093F\u0928\u093E \u0915\u0947\u0935\u0932 \u0928\u093F\u0930\u094D\u0927\u093E\u0930\u093F\u0924 \u0905\u0935\u0938\u094D\u0925\u093E\u0913\u0902 \u092A\u0930 \u0938\u092E\u092F \u0938\u0947 \u0938\u093F\u0902\u091A\u093E\u0908 \u0915\u0930\u0947\u0902; \u092A\u0941\u0906\u0932 \u0914\u0930 \u0924\u093F\u0930\u092A\u093E\u0932 \u0928\u0930\u094D\u0938\u0930\u0940 \u0935 \u092A\u0936\u0941\u0913\u0902 \u0915\u0947 \u0932\u093F\u090F \u0938\u0941\u0930\u0915\u094D\u0937\u093F\u0924 \u0930\u0916\u0947\u0902\u0964"
    },
    actionSteps: [
      {
        en: "Avoid applying straw mulch or tarpaulins over standing wheat\u2014it does not require frost covers.",
        hi: "\u0916\u0921\u093C\u0940 \u0917\u0947\u0939\u0942\u0902 \u0915\u0940 \u092B\u0938\u0932 \u092A\u0930 \u092A\u0941\u0906\u0932 \u092F\u093E \u0924\u093F\u0930\u092A\u093E\u0932 \u0928 \u0921\u093E\u0932\u0947\u0902\u2014\u0907\u0938\u0947 \u0922\u0915\u0928\u0947 \u0915\u0940 \u0906\u0935\u0936\u094D\u092F\u0915\u0924\u093E \u0928\u0939\u0940\u0902 \u0939\u094B\u0924\u0940\u0964"
      },
      {
        en: "Ensure timely light irrigation at crown-root (21 days) or ear/grain stage, draining excess rain or fog water.",
        hi: "\u0924\u093E\u091C \u091C\u0921\u093C (21 \u0926\u093F\u0928) \u092F\u093E \u092C\u093E\u0932\u0940 \u0905\u0935\u0938\u094D\u0925\u093E \u092A\u0930 \u0939\u0932\u094D\u0915\u0940 \u0938\u093F\u0902\u091A\u093E\u0908 \u0938\u0941\u0928\u093F\u0936\u094D\u091A\u093F\u0924 \u0915\u0930\u0947\u0902 \u0914\u0930 \u0905\u0924\u093F\u0930\u093F\u0915\u094D\u0924 \u092A\u093E\u0928\u0940 \u092C\u093E\u0939\u0930 \u0928\u093F\u0915\u093E\u0932\u0947\u0902\u0964"
      }
    ],
    reasonTemplate: {
      en: "Cool winter temperatures naturally support wheat tillering; wheat is far more cold-tolerant than vegetable nurseries or flowering mustard.",
      hi: "\u0920\u0902\u0921\u093E \u092E\u094C\u0938\u092E \u0917\u0947\u0939\u0942\u0902 \u092E\u0947\u0902 \u0915\u0932\u094D\u0932\u0947 \u092B\u0942\u091F\u0928\u0947 \u0915\u0947 \u0932\u093F\u090F \u0905\u0928\u0941\u0915\u0942\u0932 \u0939\u0948; \u0917\u0947\u0939\u0942\u0902 \u0938\u092C\u094D\u091C\u0940 \u0928\u0930\u094D\u0938\u0930\u0940 \u092F\u093E \u0938\u0930\u0938\u094B\u0902 \u0915\u0940 \u0924\u0941\u0932\u0928\u093E \u092E\u0947\u0902 \u0915\u093E\u092B\u0940 \u0905\u0927\u093F\u0915 \u0920\u0902\u0921 \u0938\u0939\u0928\u0936\u0940\u0932 \u0939\u0948\u0964"
    },
    safetyNotes: {
      en: "VERIFICATION NOTE: Conserve straw and cover sheets strictly for high-vulnerability livestock and nurseries.",
      hi: "\u0938\u0924\u094D\u092F\u093E\u092A\u0928 \u0928\u094B\u091F: \u092A\u0941\u0906\u0932 \u0914\u0930 \u091A\u093E\u0926\u0930\u0947\u0902 \u0915\u0947\u0935\u0932 \u0905\u0927\u093F\u0915 \u0938\u0902\u0935\u0947\u0926\u0928\u0936\u0940\u0932 \u092A\u0936\u0941\u0913\u0902 \u0914\u0930 \u0928\u0930\u094D\u0938\u0930\u0940 \u0915\u0947 \u0932\u093F\u090F \u092C\u091A\u093E\u0915\u0930 \u0930\u0916\u0947\u0902\u0964"
    },
    fallbackAlternative: {
      en: "No extra winter covering materials needed; focus on field drainage and timely KVK yellow-rust checks during dense fog.",
      hi: "\u0915\u094B\u0908 \u0905\u0924\u093F\u0930\u093F\u0915\u094D\u0924 \u0922\u0915\u0928\u0947 \u0915\u0940 \u0938\u093E\u092E\u0917\u094D\u0930\u0940 \u0906\u0935\u0936\u094D\u092F\u0915 \u0928\u0939\u0940\u0902; \u0915\u094B\u0939\u0930\u0947 \u092E\u0947\u0902 \u091C\u0932 \u0928\u093F\u0915\u093E\u0938\u0940 \u0914\u0930 \u092A\u0940\u0932\u093E \u0930\u0924\u0941\u0906 \u091C\u093E\u0902\u091A \u092A\u0930 \u0927\u094D\u092F\u093E\u0928 \u0926\u0947\u0902\u0964"
    }
  },
  {
    ruleId: "KK-CROP-PULSE-PEA-01",
    sourceReference: "ICAR-IIPR Chickpea & Field Pea Frost Management Advisory",
    category: "crop",
    subjectKeys: ["chickpea", "pea"],
    stagesOrVulnerabilities: ["flowering", "fruiting", "pod_grain_filling"],
    conditions: ["frost_risk", "cold_wave"],
    regionApplicability: "Central & Northern India Pulse Regions",
    baseRiskScore: 78,
    verifiedCalculationAvailable: true,
    visualGuideId: "pulse_frost_care",
    timingCategory: "before_sunset",
    perUnitNeed: {
      labourUnits: 1
    },
    recommendation: {
      en: "Provide a single light evening irrigation only if topsoil is dry ahead of a clear frost night; prevent standing water.",
      hi: "\u092F\u0926\u093F \u0938\u093E\u092B \u092A\u093E\u0932\u0947 \u0935\u093E\u0932\u0940 \u0930\u093E\u0924 \u0938\u0947 \u092A\u0939\u0932\u0947 \u092E\u093F\u091F\u094D\u091F\u0940 \u0938\u0942\u0916\u0940 \u0939\u094B, \u0924\u094B \u0936\u093E\u092E \u0915\u094B \u0915\u0947\u0935\u0932 \u090F\u0915 \u0939\u0932\u094D\u0915\u0940 \u0938\u093F\u0902\u091A\u093E\u0908 \u0915\u0930\u0947\u0902; \u0916\u0947\u0924 \u092E\u0947\u0902 \u092A\u093E\u0928\u0940 \u091C\u092E\u093E \u0928 \u0939\u094B\u0928\u0947 \u0926\u0947\u0902\u0964"
    },
    actionSteps: [
      {
        en: "Check 5 cm topsoil moisture first; irrigate lightly only if dry and frost is forecast.",
        hi: "\u092A\u0939\u0932\u0947 5 \u0938\u0947\u092E\u0940 \u0917\u0939\u0930\u0940 \u092E\u093F\u091F\u094D\u091F\u0940 \u0915\u0940 \u0928\u092E\u0940 \u091C\u093E\u0902\u091A\u0947\u0902; \u0938\u0942\u0916\u0940 \u0939\u094B\u0928\u0947 \u0914\u0930 \u092A\u093E\u0932\u0947 \u0915\u0940 \u091A\u0947\u0924\u093E\u0935\u0928\u0940 \u092A\u0930 \u0939\u0940 \u0939\u0932\u094D\u0915\u0940 \u0938\u093F\u0902\u091A\u093E\u0908 \u0915\u0930\u0947\u0902\u0964"
      },
      {
        en: "Keep field bund outlets open to prevent stagnant water that causes wilt or root rot.",
        hi: "\u0916\u0947\u0924 \u0915\u0940 \u092E\u0947\u0921\u093C \u0938\u0947 \u0905\u0924\u093F\u0930\u093F\u0915\u094D\u0924 \u092A\u093E\u0928\u0940 \u0928\u093F\u0915\u093E\u0932\u0928\u0947 \u0915\u093E \u0930\u093E\u0938\u094D\u0924\u093E \u0916\u0941\u0932\u093E \u0930\u0916\u0947\u0902 \u0924\u093E\u0915\u093F \u0909\u0915\u0920\u093E \u092F\u093E \u091C\u0921\u093C \u0917\u0932\u0928 \u0928 \u0939\u094B\u0964"
      }
    ],
    reasonTemplate: {
      en: "Dry soils during frost trigger flower and young-pod drop in chickpea and field pea.",
      hi: "\u0938\u0942\u0916\u0947 \u0916\u0947\u0924 \u092E\u0947\u0902 \u092A\u093E\u0932\u093E \u092A\u0921\u093C\u0928\u0947 \u092A\u0930 \u091A\u0928\u093E \u0914\u0930 \u092E\u091F\u0930 \u092E\u0947\u0902 \u092B\u0942\u0932 \u0935 \u091B\u094B\u091F\u0940 \u092B\u0932\u093F\u092F\u093E\u0902 \u091D\u0921\u093C\u0928\u0947 \u0915\u093E \u0916\u0924\u0930\u093E \u092C\u0922\u093C \u091C\u093E\u0924\u093E \u0939\u0948\u0964"
    },
    safetyNotes: {
      en: "SAFETY WARNING: Pulses suffer severely in waterlogged cold soils\u2014never flood-irrigate.",
      hi: "\u0938\u0941\u0930\u0915\u094D\u0937\u093E \u091A\u0947\u0924\u093E\u0935\u0928\u0940: \u0926\u0932\u0939\u0928 \u092B\u0938\u0932\u0947\u0902 \u0920\u0902\u0921\u0947 \u0916\u0921\u093C\u0947 \u092A\u093E\u0928\u0940 \u092E\u0947\u0902 \u091C\u0932\u094D\u0926\u0940 \u0916\u0930\u093E\u092C \u0939\u094B\u0924\u0940 \u0939\u0948\u0902\u2014\u0915\u092D\u0940 \u092D\u093E\u0930\u0940 \u0938\u093F\u0902\u091A\u093E\u0908 \u0928 \u0915\u0930\u0947\u0902\u0964"
    },
    fallbackAlternative: {
      en: "If irrigation is unavailable, avoid disturbing soil crust before frost and protect windward edges with dry bund vegetation.",
      hi: "\u0938\u093F\u0902\u091A\u093E\u0908 \u0928 \u0939\u094B\u0928\u0947 \u092A\u0930 \u092A\u093E\u0932\u0947 \u0938\u0947 \u092A\u0939\u0932\u0947 \u091C\u0941\u0924\u093E\u0908 \u0928 \u0915\u0930\u0947\u0902 \u0914\u0930 \u0939\u0935\u093E \u0935\u093E\u0932\u0947 \u0915\u093F\u0928\u093E\u0930\u094B\u0902 \u092A\u0930 \u0938\u0942\u0916\u0940 \u092E\u0947\u0921\u093C \u0918\u093E\u0938/\u0906\u0921\u093C \u092C\u0928\u093E\u090F \u0930\u0916\u0947\u0902\u0964"
    }
  },
  {
    ruleId: "KK-CROP-HARVESTED-COVER-01",
    sourceReference: "Post-Harvest Winter Moisture & Fog Protection Guidance",
    category: "crop",
    subjectKeys: ["mustard", "wheat", "potato", "chickpea", "pea", "other"],
    stagesOrVulnerabilities: ["harvested"],
    conditions: ["dense_fog", "frost_risk", "cold_wave", "normal_winter"],
    regionApplicability: "All Winter Farming Zones",
    baseRiskScore: 60,
    verifiedCalculationAvailable: true,
    visualGuideId: "fog_inspection",
    timingCategory: "before_sunset",
    perUnitNeed: {
      coveringSheets: 2,
      labourUnits: 0.5
    },
    recommendation: {
      en: "Cover harvested produce stacks off bare damp ground with tarpaulin before evening dew and fog settle.",
      hi: "\u0915\u091F\u0940 \u0939\u0941\u0908 \u0909\u092A\u091C \u092F\u093E \u0922\u0947\u0930 \u0915\u094B \u0917\u0940\u0932\u0940 \u091C\u092E\u0940\u0928 \u0938\u0947 \u090A\u092A\u0930 \u0930\u0916\u0915\u0930 \u0936\u093E\u092E \u0915\u0940 \u0913\u0938 \u0914\u0930 \u0915\u094B\u0939\u0930\u0947 \u0938\u0947 \u092A\u0939\u0932\u0947 \u0924\u093F\u0930\u092A\u093E\u0932 \u0938\u0947 \u0922\u0915 \u0926\u0947\u0902\u0964"
    },
    actionSteps: [
      {
        en: "Place straw or wooden pallets underneath harvested bags/heaps so ground dampness does not enter.",
        hi: "\u0915\u091F\u0940 \u0909\u092A\u091C \u092F\u093E \u092C\u094B\u0930\u094B\u0902 \u0915\u0947 \u0928\u0940\u091A\u0947 \u092A\u0941\u0906\u0932 \u092F\u093E \u0932\u0915\u0921\u093C\u0940 \u092C\u093F\u091B\u093E\u090F\u0902 \u0924\u093E\u0915\u093F \u091C\u092E\u0940\u0928 \u0915\u0940 \u0928\u092E\u0940 \u0928 \u091A\u0922\u093C\u0947\u0964"
      },
      {
        en: "Cover stacks securely before sunset and air during dry midday sun.",
        hi: "\u0938\u0942\u0930\u094D\u092F\u093E\u0938\u094D\u0924 \u0938\u0947 \u092A\u0939\u0932\u0947 \u0924\u093F\u0930\u092A\u093E\u0932 \u0938\u0947 \u0905\u091A\u094D\u091B\u0940 \u0924\u0930\u0939 \u0922\u0915 \u0926\u0947\u0902 \u0914\u0930 \u0926\u094B\u092A\u0939\u0930 \u0915\u0940 \u0927\u0942\u092A \u092E\u0947\u0902 \u0939\u0932\u094D\u0915\u0940 \u0939\u0935\u093E \u0932\u0917\u0928\u0947 \u0926\u0947\u0902\u0964"
      }
    ],
    reasonTemplate: {
      en: "Winter night dew and persistent fog rapidly raise moisture in uncovered harvested produce.",
      hi: "\u0938\u0930\u094D\u0926\u0940 \u0915\u0940 \u0930\u093E\u0924 \u0915\u0940 \u0913\u0938 \u0914\u0930 \u0932\u0917\u093E\u0924\u093E\u0930 \u0915\u094B\u0939\u0930\u093E \u0916\u0941\u0932\u0940 \u0915\u091F\u0940 \u0909\u092A\u091C \u092E\u0947\u0902 \u0928\u092E\u0940 \u0914\u0930 \u092B\u092B\u0942\u0902\u0926 \u092C\u0922\u093C\u093E \u0938\u0915\u0924\u093E \u0939\u0948\u0964"
    },
    safetyNotes: {
      en: "SAFETY NOTE: Leave a side slit open during sunny midday hours so trapped moisture escapes.",
      hi: "\u0938\u0941\u0930\u0915\u094D\u0937\u093E \u091A\u0947\u0924\u093E\u0935\u0928\u0940: \u0926\u094B\u092A\u0939\u0930 \u0915\u0940 \u0927\u0942\u092A \u092E\u0947\u0902 \u0924\u093F\u0930\u092A\u093E\u0932 \u0915\u093E \u0915\u093F\u0928\u093E\u0930\u093E \u0916\u094B\u0932 \u0926\u0947\u0902 \u0924\u093E\u0915\u093F \u0905\u0902\u0926\u0930 \u0915\u0940 \u0928\u092E\u0940 \u0938\u0942\u0916 \u0938\u0915\u0947\u0964"
    },
    fallbackAlternative: {
      en: "Move harvested produce into a dry indoor room or under an elevated thatch roof if sheets are unavailable.",
      hi: "\u0924\u093F\u0930\u092A\u093E\u0932 \u0928 \u0939\u094B\u0928\u0947 \u092A\u0930 \u0915\u091F\u0940 \u0909\u092A\u091C \u0915\u094B \u0938\u0942\u0916\u0947 \u0915\u092E\u0930\u0947 \u092F\u093E \u090A\u0902\u091A\u0947 \u091B\u092A\u094D\u092A\u0930 \u0915\u0947 \u0928\u0940\u091A\u0947 \u0930\u0916\u0947\u0902\u0964"
    }
  },
  {
    ruleId: "KK-CROP-GENERAL-UNVERIFIED",
    sourceReference: "KhetKavach Conservative Agricultural Safety Fallback",
    category: "crop",
    subjectKeys: ["other"],
    stagesOrVulnerabilities: [
      "sowing",
      "seedling",
      "early_growth",
      "vegetative",
      "flowering",
      "fruiting",
      "pod_grain_filling",
      "maturity"
    ],
    conditions: ["normal_winter", "dense_fog", "frost_risk", "cold_wave"],
    regionApplicability: "General Advisory (Local KVK Confirmation Recommended)",
    baseRiskScore: 56,
    verifiedCalculationAvailable: false,
    visualGuideId: "fog_inspection",
    timingCategory: "morning",
    recommendation: {
      en: "Exact per-acre material quantities are not pre-calculated for this custom crop; avoid waterlogging, keep windward bunds tidy, and verify stage protection with your local KVK.",
      hi: "\u0907\u0938 \u0915\u0938\u094D\u091F\u092E \u092B\u0938\u0932 \u0915\u0947 \u0932\u093F\u090F \u0928\u093F\u0936\u094D\u091A\u093F\u0924 \u092A\u094D\u0930\u0924\u093F-\u090F\u0915\u0921\u093C \u0938\u093E\u092E\u0917\u094D\u0930\u0940 \u0917\u0923\u0928\u093E \u0909\u092A\u0932\u092C\u094D\u0927 \u0928\u0939\u0940\u0902 \u0939\u0948; \u091C\u0932\u092D\u0930\u093E\u0935 \u0938\u0947 \u092C\u091A\u0947\u0902, \u092E\u0947\u0921\u093C \u0938\u093E\u092B \u0930\u0916\u0947\u0902 \u0914\u0930 \u0938\u094D\u0925\u093E\u0928\u0940\u092F \u0915\u0943\u0937\u093F \u0935\u093F\u091C\u094D\u091E\u093E\u0928 \u0915\u0947\u0902\u0926\u094D\u0930 (KVK) \u0938\u0947 \u092A\u0941\u0937\u094D\u091F\u093F \u0915\u0930\u0947\u0902\u0964"
    },
    actionSteps: [
      {
        en: "Inspect young shoots and flowers right after sunrise following cold nights for wilting or frost scorch.",
        hi: "\u0920\u0902\u0921\u0940 \u0930\u093E\u0924 \u0915\u0947 \u092C\u093E\u0926 \u0938\u0942\u0930\u094D\u092F\u094B\u0926\u092F \u092A\u0930 \u0928\u0908 \u092A\u0924\u094D\u0924\u093F\u092F\u094B\u0902 \u0914\u0930 \u092B\u0942\u0932\u094B\u0902 \u092E\u0947\u0902 \u092E\u0941\u0930\u091D\u093E\u0928\u0947 \u092F\u093E \u092A\u093E\u0932\u0947 \u0915\u0947 \u0905\u0938\u0930 \u0915\u0940 \u091C\u093E\u0902\u091A \u0915\u0930\u0947\u0902\u0964"
      },
      {
        en: "Keep root-zone drainage clear and avoid unnecessary evening flooding during dense fog.",
        hi: "\u091C\u0921\u093C\u094B\u0902 \u0915\u0947 \u092A\u093E\u0938 \u091C\u0932 \u0928\u093F\u0915\u093E\u0938\u0940 \u0938\u093E\u092B \u0930\u0916\u0947\u0902 \u0914\u0930 \u0918\u0928\u0947 \u0915\u094B\u0939\u0930\u0947 \u092E\u0947\u0902 \u0936\u093E\u092E \u0915\u0940 \u092D\u093E\u0930\u0940 \u0938\u093F\u0902\u091A\u093E\u0908 \u0938\u0947 \u092C\u091A\u0947\u0902\u0964"
      }
    ],
    reasonTemplate: {
      en: "KhetKavach avoids fabricating unverified resource ratios when crop-specific data falls outside the verified extension rule set.",
      hi: "\u0938\u0924\u094D\u092F\u093E\u092A\u093F\u0924 \u0915\u0943\u0937\u093F \u0928\u093F\u092F\u092E \u0921\u0947\u091F\u093E \u0915\u0947 \u092C\u093E\u0939\u0930 \u0915\u0940 \u092B\u0938\u0932\u094B\u0902 \u0915\u0947 \u0932\u093F\u090F \u0916\u0947\u0924\u0915\u0935\u091A \u092E\u0928\u0917\u0922\u093C\u0902\u0924 \u0938\u093E\u092E\u0917\u094D\u0930\u0940 \u092E\u093E\u0924\u094D\u0930\u093E \u0915\u093E \u0905\u0928\u0941\u092E\u093E\u0928 \u0928\u0939\u0940\u0902 \u0932\u0917\u093E\u0924\u093E\u0964"
    },
    safetyNotes: {
      en: "TRANSPARENCY NOTICE: KhetKavach does not invent material quantities, yield-loss percentages, or disease diagnoses without verified rules.",
      hi: "\u092A\u093E\u0930\u0926\u0930\u094D\u0936\u093F\u0924\u093E \u0938\u0942\u091A\u0928\u093E: \u0916\u0947\u0924\u0915\u0935\u091A \u092C\u093F\u0928\u093E \u0938\u0924\u094D\u092F\u093E\u092A\u093F\u0924 \u0928\u093F\u092F\u092E \u0915\u0947 \u0938\u093E\u092E\u0917\u094D\u0930\u0940 \u092E\u093E\u0924\u094D\u0930\u093E, \u0909\u092A\u091C \u0928\u0941\u0915\u0938\u093E\u0928 \u092A\u094D\u0930\u0924\u093F\u0936\u0924 \u092F\u093E \u0930\u094B\u0917 \u0928\u093F\u0926\u093E\u0928 \u0915\u093E \u0926\u093E\u0935\u093E \u0928\u0939\u0940\u0902 \u0915\u0930\u0924\u093E\u0964"
    },
    fallbackAlternative: {
      en: "Consult your nearest KVK helpline and reserve scarce straw/tarpaulins for verified high-risk nurseries and livestock.",
      hi: "\u0928\u091C\u0926\u0940\u0915\u0940 KVK \u0915\u0947\u0902\u0926\u094D\u0930 \u0938\u0947 \u0938\u0932\u093E\u0939 \u0932\u0947\u0902 \u0914\u0930 \u0938\u0940\u092E\u093F\u0924 \u092A\u0941\u0906\u0932 \u0935 \u0924\u093F\u0930\u092A\u093E\u0932 \u0938\u0924\u094D\u092F\u093E\u092A\u093F\u0924 \u0909\u091A\u094D\u091A \u091C\u094B\u0916\u093F\u092E \u0928\u0930\u094D\u0938\u0930\u0940 \u0935 \u092A\u0936\u0941\u0913\u0902 \u0915\u0947 \u0932\u093F\u090F \u0938\u0941\u0930\u0915\u094D\u0937\u093F\u0924 \u0930\u0916\u0947\u0902\u0964"
    }
  }
];

// src/i18n/translations.ts
var CROP_TRANSLATIONS = {
  mustard: { en: "Mustard", hi: "\u0938\u0930\u0938\u094B\u0902" },
  vegetable_nursery: { en: "Vegetable Nursery", hi: "\u0938\u092C\u094D\u091C\u093C\u0940 \u0915\u0940 \u0928\u0930\u094D\u0938\u0930\u0940" },
  potato: { en: "Potato", hi: "\u0906\u0932\u0942" },
  wheat: { en: "Wheat", hi: "\u0917\u0947\u0939\u0942\u0901" },
  chickpea: { en: "Chickpea", hi: "\u091A\u0928\u093E" },
  pea: { en: "Green Pea", hi: "\u092E\u091F\u0930" },
  tomato: { en: "Tomato", hi: "\u091F\u092E\u093E\u091F\u0930" },
  chilli: { en: "Chilli", hi: "\u092E\u093F\u0930\u094D\u091A" },
  brinjal: { en: "Brinjal", hi: "\u092C\u0948\u0902\u0917\u0928" },
  cauliflower: { en: "Cauliflower", hi: "\u092B\u0942\u0932\u0917\u094B\u092D\u0940" },
  other: { en: "Other Crop", hi: "\u0905\u0928\u094D\u092F \u092B\u0938\u0932" }
};
function translateCropName(cropKey, fallbackName, lang) {
  if (cropKey === "other" && fallbackName?.trim()) return fallbackName.trim();
  const hit = CROP_TRANSLATIONS[cropKey];
  if (hit) return lang === "hi" ? hit.hi : hit.en;
  if (fallbackName?.trim()) return fallbackName.trim();
  return lang === "hi" ? "\u092B\u0938\u0932" : "Crop";
}
var ANIMAL_TRANSLATIONS = {
  cow: { en: "Cow", enPlural: "Cows", hi: "\u0917\u093E\u092F", hiOblique: "\u0917\u093E\u092F\u094B\u0902" },
  buffalo: { en: "Buffalo", enPlural: "Buffaloes", hi: "\u092D\u0948\u0902\u0938", hiOblique: "\u092D\u0948\u0902\u0938\u094B\u0902" },
  calf: { en: "Calf", enPlural: "Calves", hi: "\u092C\u091B\u0921\u093C\u093E", hiOblique: "\u092C\u091B\u0921\u093C\u0947" },
  goat: { en: "Goat", enPlural: "Goats", hi: "\u092C\u0915\u0930\u0940", hiOblique: "\u092C\u0915\u0930\u093F\u092F\u094B\u0902" },
  sheep: { en: "Sheep", enPlural: "Sheep", hi: "\u092D\u0947\u0921\u093C", hiOblique: "\u092D\u0947\u0921\u093C\u094B\u0902" },
  poultry: { en: "Poultry", enPlural: "Poultry Birds", hi: "\u092E\u0941\u0930\u094D\u0917\u0940", hiOblique: "\u092E\u0941\u0930\u094D\u0917\u093F\u092F\u094B\u0902" },
  other: { en: "Animal", enPlural: "Animals", hi: "\u092A\u0936\u0941", hiOblique: "\u092A\u0936\u0941\u0913\u0902" }
};
function translateAnimalName(animalKey, fallbackName, count, lang, useActionPhrase = false) {
  if (animalKey === "other" && fallbackName?.trim()) return fallbackName.trim();
  const hit = ANIMAL_TRANSLATIONS[animalKey];
  if (!hit) {
    return fallbackName?.trim() || (lang === "hi" ? "\u092A\u0936\u0941" : "Livestock");
  }
  if (lang === "en") {
    return count === 1 ? hit.en : hit.enPlural;
  }
  if (useActionPhrase) {
    return count === 1 ? animalKey === "calf" ? hit.hiOblique : hit.hi : hit.hiOblique;
  }
  return hit.hi;
}
var GROWTH_STAGE_MAP = {
  sowing: { en: "Sowing", hi: "\u092C\u0941\u0935\u093E\u0908 \u0905\u0935\u0938\u094D\u0925\u093E" },
  seedling: { en: "Seedling / Nursery", hi: "\u0905\u0902\u0915\u0941\u0930\u0923 \u0935 \u092A\u094C\u0927 \u0905\u0935\u0938\u094D\u0925\u093E" },
  early_growth: { en: "Early Growth", hi: "\u092A\u094D\u0930\u093E\u0930\u0902\u092D\u093F\u0915 \u0935\u0943\u0926\u094D\u0927\u093F" },
  vegetative: { en: "Vegetative Growth", hi: "\u0935\u093E\u0928\u0938\u094D\u092A\u0924\u093F\u0915 \u0935\u0943\u0926\u094D\u0927\u093F" },
  flowering: { en: "Flowering Stage", hi: "\u092B\u0942\u0932 \u0906\u0928\u0947 \u0915\u0940 \u0905\u0935\u0938\u094D\u0925\u093E" },
  fruiting: { en: "Fruiting Stage", hi: "\u092B\u0932 \u0935 \u092B\u0932\u0940 \u0905\u0935\u0938\u094D\u0925\u093E" },
  pod_grain_filling: { en: "Pod / Grain Filling", hi: "\u0926\u093E\u0928\u093E \u0935 \u092B\u0932\u0940 \u092D\u0930\u093E\u0935" },
  maturity: { en: "Maturity", hi: "\u092A\u0915\u0928\u0947 \u0915\u0940 \u0905\u0935\u0938\u094D\u0925\u093E" },
  harvested: { en: "Harvested", hi: "\u0915\u091F\u093E\u0908 \u0939\u094B \u091A\u0941\u0915\u0940" }
};
function translateGrowthStage(stage, lang) {
  const hit = GROWTH_STAGE_MAP[stage];
  if (hit) return lang === "hi" ? hit.hi : hit.en;
  return stage.replace(/_/g, " ");
}
var VULNERABILITY_MAP = {
  young_calf: { en: "Young / Calf / Kid", hi: "\u0915\u092E \u0909\u092E\u094D\u0930 \u0915\u093E \u092C\u091A\u094D\u091A\u093E / \u092C\u091B\u0921\u093C\u093E" },
  lactating: { en: "Lactating / Milch", hi: "\u0926\u0942\u0927 \u0926\u0947\u0928\u0947 \u0935\u093E\u0932\u093E \u092A\u0936\u0941" },
  pregnant: { en: "Pregnant", hi: "\u0917\u0930\u094D\u092D\u0935\u0924\u0940" },
  aged_sick: { en: "Aged or Weak", hi: "\u0915\u092E\u091C\u093C\u094B\u0930 \u092F\u093E \u0935\u0943\u0926\u094D\u0927" },
  healthy_adult: { en: "Healthy Adult", hi: "\u0938\u094D\u0935\u0938\u094D\u0925 \u0935\u092F\u0938\u094D\u0915" }
};
function translateVulnerability(vuln, lang) {
  const hit = VULNERABILITY_MAP[vuln];
  if (hit) return lang === "hi" ? hit.hi : hit.en;
  return vuln.replace(/_/g, " ");
}

// src/engine/winterRulesEngine.ts
function roundToOne(val) {
  return Math.round(val * 10) / 10;
}
function roundWhole(val) {
  return Math.round(val);
}
function conditionSeverityMultiplier(condition) {
  switch (condition) {
    case "cold_wave":
      return 1.2;
    case "frost_risk":
      return 1.1;
    case "dense_fog":
      return 0.95;
    case "normal_winter":
    default:
      return 0.75;
  }
}
function riskFromScore(score) {
  if (score >= 88) return "Critical";
  if (score >= 70) return "High";
  if (score >= 48) return "Moderate";
  return "Low";
}
function findMatchingRule(category, subjectKey, stageOrVuln, condition) {
  const exact = AGRICULTURAL_RULE_LIBRARY.find(
    (r) => r.category === category && r.subjectKeys.includes(subjectKey) && r.stagesOrVulnerabilities.includes(stageOrVuln) && r.conditions.includes(condition)
  );
  if (exact) return exact;
  const bySubjectAndCondition = AGRICULTURAL_RULE_LIBRARY.find(
    (r) => r.category === category && r.subjectKeys.includes(subjectKey) && r.conditions.includes(condition)
  );
  if (bySubjectAndCondition) return bySubjectAndCondition;
  const bySubject = AGRICULTURAL_RULE_LIBRARY.find(
    (r) => r.category === category && r.subjectKeys.includes(subjectKey)
  );
  if (bySubject) return bySubject;
  if (category === "livestock") {
    return AGRICULTURAL_RULE_LIBRARY.find((r) => r.ruleId === "KK-LIVE-BUFFALO-DAIRY-02") || AGRICULTURAL_RULE_LIBRARY[0];
  }
  return AGRICULTURAL_RULE_LIBRARY.find((r) => r.ruleId === "KK-CROP-GENERAL-UNVERIFIED") || AGRICULTURAL_RULE_LIBRARY[AGRICULTURAL_RULE_LIBRARY.length - 1];
}
function allocateBundle(pool, needed) {
  const allocated = {};
  const shortage = {};
  let totalNeededSignals = 0;
  let totalMetSignals = 0;
  const keys = [
    "dryStrawKg",
    "mulchKg",
    "coveringSheets",
    "fodderKg",
    "labourUnits"
  ];
  for (const key of keys) {
    const req = needed[key] ?? 0;
    if (req > 0) {
      totalNeededSignals += 1;
      const avail = Math.max(0, pool[key]);
      const given = Math.min(avail, req);
      const rem = Math.max(0, roundToOne(req - given));
      pool[key] = Math.max(0, roundToOne(avail - given));
      allocated[key] = roundToOne(given);
      shortage[key] = rem;
      if (rem <= 0.01) {
        totalMetSignals += 1;
      } else if (given > 0) {
        totalMetSignals += 0.5;
      }
    }
  }
  let status = "Feasible";
  if (totalNeededSignals === 0) {
    status = "Feasible";
  } else if (totalMetSignals === totalNeededSignals) {
    status = "Feasible";
  } else if (totalMetSignals > 0) {
    status = "Partially Covered";
  } else {
    status = "Resource Constrained";
  }
  return { allocated, shortage, status };
}
function formatBundleText(bundle, lang) {
  const parts = [];
  if ((bundle.dryStrawKg ?? 0) > 0) {
    parts.push(`${bundle.dryStrawKg} ${lang === "hi" ? "\u0915\u093F\u0917\u094D\u0930\u093E \u0938\u0942\u0916\u093E \u092A\u0941\u0906\u0932" : "kg dry straw"}`);
  }
  if ((bundle.mulchKg ?? 0) > 0) {
    parts.push(`${bundle.mulchKg} ${lang === "hi" ? "\u0915\u093F\u0917\u094D\u0930\u093E \u092E\u0932\u094D\u091A" : "kg mulch"}`);
  }
  if ((bundle.coveringSheets ?? 0) > 0) {
    parts.push(`${bundle.coveringSheets} ${lang === "hi" ? "\u0924\u093F\u0930\u092A\u093E\u0932/\u092A\u0930\u094D\u0926\u0947" : "sheets/curtains"}`);
  }
  if ((bundle.fodderKg ?? 0) > 0) {
    parts.push(`${bundle.fodderKg} ${lang === "hi" ? "\u0915\u093F\u0917\u094D\u0930\u093E \u091A\u093E\u0930\u093E" : "kg fodder"}`);
  }
  if ((bundle.labourUnits ?? 0) > 0) {
    parts.push(`${bundle.labourUnits} ${lang === "hi" ? "\u0935\u094D\u092F\u0915\u094D\u0924\u093F-\u0926\u093F\u0935\u0938 \u0936\u094D\u0930\u092E" : "person-days labour"}`);
  }
  return parts.length > 0 ? parts.join(" \xB7 ") : lang === "hi" ? "\u0915\u094B\u0908 \u0928\u093F\u0936\u094D\u091A\u093F\u0924 \u0938\u093E\u092E\u0917\u094D\u0930\u0940 \u092E\u093E\u0924\u094D\u0930\u093E \u0932\u093E\u0917\u0942 \u0928\u0939\u0940\u0902" : "No calculated material bundle";
}
function getTimingLabel(cat) {
  switch (cat) {
    case "before_sunset":
      return {
        en: "Before sunset (complete by 5:30 PM)",
        hi: "\u0938\u0942\u0930\u094D\u092F\u093E\u0938\u094D\u0924 \u0938\u0947 \u092A\u0939\u0932\u0947 (\u0936\u093E\u092E 5:30 \u092C\u091C\u0947 \u0924\u0915 \u092A\u0942\u0930\u093E \u0915\u0930\u0947\u0902)"
      };
    case "overnight_dawn":
      return {
        en: "Overnight & pre-dawn (2:00 AM \u2013 6:00 AM watch)",
        hi: "\u0930\u093E\u0924 \u0935 \u092D\u094B\u0930 (\u0930\u093E\u0924 2:00 \u0938\u0947 \u0938\u0941\u092C\u0939 6:00 \u092C\u091C\u0947 \u0924\u0915 \u0928\u093F\u0917\u0930\u093E\u0928\u0940)"
      };
    case "morning":
      return {
        en: "Morning window (after sunrise / fog lift)",
        hi: "\u0938\u0941\u092C\u0939 \u0915\u093E \u0938\u092E\u092F (\u0938\u0942\u0930\u094D\u092F\u094B\u0926\u092F / \u0915\u094B\u0939\u0930\u093E \u091B\u0902\u091F\u0928\u0947 \u0915\u0947 \u092C\u093E\u0926)"
      };
  }
}
function evaluateLivestockEntry(entry, condition, shelterType, shelterCondition, windSpeedKmh) {
  const effectiveKey = entry.vulnerability === "young_calf" && (entry.animalKey === "buffalo" || entry.animalKey === "cow") ? "calf" : entry.animalKey;
  const rule = findMatchingRule("livestock", effectiveKey, entry.vulnerability, condition);
  const vulnBoost = entry.vulnerability === "young_calf" || entry.vulnerability === "aged_sick" ? 8 : entry.vulnerability === "pregnant" || entry.vulnerability === "lactating" ? 4 : 0;
  const condBoost = condition === "cold_wave" ? 6 : condition === "frost_risk" ? 4 : 0;
  const shelterExposed = shelterType === "open_yard" || shelterCondition === "drafty" || shelterCondition === "damp_floor" || shelterCondition === "needs_repair";
  const shelterBoost = shelterExposed ? 4 : 0;
  const windBoost = (windSpeedKmh ?? 0) >= 14 ? 2 : 0;
  const score = Math.min(100, rule.baseRiskScore + vulnBoost + condBoost + shelterBoost + windBoost);
  const mult = condition === "cold_wave" ? 1.15 : condition === "frost_risk" ? 1 : 0.85;
  const dampStrawMult = shelterCondition === "damp_floor" ? 1.25 : 1;
  const needed = {};
  if (rule.verifiedCalculationAvailable && rule.perUnitNeed) {
    if (rule.perUnitNeed.dryStrawKg) {
      needed.dryStrawKg = roundWhole(rule.perUnitNeed.dryStrawKg * entry.count * mult * dampStrawMult);
    }
    if (rule.perUnitNeed.coveringSheets) {
      const extraCurtain = shelterType === "open_yard" || shelterCondition === "drafty" ? 1 : 0;
      needed.coveringSheets = roundWhole(
        Math.max(1, rule.perUnitNeed.coveringSheets * entry.count) + extraCurtain
      );
    }
    if (rule.perUnitNeed.fodderKg) {
      needed.fodderKg = roundWhole(rule.perUnitNeed.fodderKg * entry.count);
    }
    if (rule.perUnitNeed.labourUnits) {
      needed.labourUnits = roundToOne(
        Math.max(0.5, rule.perUnitNeed.labourUnits * Math.min(entry.count, 3))
      );
    }
  }
  let shelterNote = null;
  if (shelterCondition === "damp_floor") {
    shelterNote = {
      en: "Damp floor reported in your shelter profile (+25% dry straw bedding allocated).",
      hi: "\u0906\u092A\u0915\u0940 \u092A\u094D\u0930\u094B\u092B\u093C\u093E\u0907\u0932 \u092E\u0947\u0902 \u0917\u0940\u0932\u093E \u092B\u0930\u094D\u0936 \u0926\u0930\u094D\u091C \u0939\u0948 (\u0907\u0938\u0932\u093F\u090F +25% \u0938\u0942\u0916\u093E \u092A\u0941\u0906\u0932 \u092C\u093F\u091B\u093E\u0935\u0928 \u091C\u094B\u0921\u093C\u093E \u0917\u092F\u093E \u0939\u0948)\u0964"
    };
  } else if (shelterType === "open_yard" || shelterCondition === "drafty") {
    shelterNote = {
      en: "Open/drafty shelter reported (+1 extra windbreak sheet included).",
      hi: "\u0916\u0941\u0932\u093E/\u0939\u0935\u093E\u0926\u093E\u0930 \u0906\u0936\u094D\u0930\u092F \u0926\u0930\u094D\u091C \u0939\u0948 (\u0907\u0938\u0932\u093F\u090F +1 \u0905\u0924\u093F\u0930\u093F\u0915\u094D\u0924 \u0939\u0935\u093E-\u0930\u094B\u0927\u0940 \u092A\u0930\u094D\u0926\u093E \u0936\u093E\u092E\u093F\u0932 \u0915\u093F\u092F\u093E \u0917\u092F\u093E \u0939\u0948)\u0964"
    };
  }
  return { rule, score, needed, shelterNote };
}
function evaluateCropEntry(entry, condition, windSpeedKmh) {
  const rule = findMatchingRule("crop", entry.cropKey, entry.growthStage, condition);
  const stageBoost = entry.growthStage === "seedling" || entry.growthStage === "early_growth" || entry.growthStage === "sowing" ? 6 : entry.growthStage === "flowering" || entry.growthStage === "fruiting" ? 5 : 0;
  const condBoost = condition === "cold_wave" ? 8 : condition === "frost_risk" ? 5 : 0;
  const concernBoost = entry.concern?.trim() ? 3 : 0;
  const windBoost = (windSpeedKmh ?? 0) >= 14 && entry.cropKey !== "wheat" ? 2 : 0;
  const baseModifier = condition === "normal_winter" ? 0.82 : 1;
  const score = Math.min(
    96,
    Math.round(rule.baseRiskScore * baseModifier + stageBoost + condBoost + concernBoost + windBoost)
  );
  const needed = {};
  if (rule.verifiedCalculationAvailable && rule.perUnitNeed) {
    const mult = conditionSeverityMultiplier(condition);
    if (rule.perUnitNeed.mulchKg) {
      needed.mulchKg = roundWhole(rule.perUnitNeed.mulchKg * entry.areaAcres * (mult >= 1 ? 1 : 0.85));
    }
    if (rule.perUnitNeed.coveringSheets) {
      needed.coveringSheets = Math.ceil(rule.perUnitNeed.coveringSheets * entry.areaAcres);
    }
    if (rule.perUnitNeed.labourUnits) {
      needed.labourUnits = roundToOne(Math.max(0.5, rule.perUnitNeed.labourUnits * entry.areaAcres));
    }
  }
  let irrigationAdjustment = null;
  if (entry.irrigationAvailable === "no" && (entry.cropKey === "mustard" || entry.cropKey === "chickpea" || entry.cropKey === "pea" || entry.cropKey === "potato")) {
    irrigationAdjustment = {
      en: "Irrigation marked unavailable: skip evening irrigation step and focus strictly on windward bund barriers and morning inspection.",
      hi: "\u0938\u093F\u0902\u091A\u093E\u0908 \u0909\u092A\u0932\u092C\u094D\u0927 \u0928\u0939\u0940\u0902 \u091A\u0941\u0928\u0940 \u0917\u0908 \u0939\u0948: \u0936\u093E\u092E \u0915\u0940 \u0938\u093F\u0902\u091A\u093E\u0908 \u0915\u0947 \u092C\u091C\u093E\u092F \u0939\u0935\u093E-\u0930\u094B\u0927\u0940 \u092E\u0947\u0921\u093C \u092C\u091A\u093E\u0935 \u0914\u0930 \u0938\u0941\u092C\u0939 \u0915\u0940 \u091C\u093E\u0902\u091A \u092A\u0930 \u0927\u094D\u092F\u093E\u0928 \u0926\u0947\u0902\u0964"
    };
  }
  return { rule, score, needed, irrigationAdjustment };
}
function getAvailabilityState(profile, key) {
  const meta = profile.inventoryMeta;
  if (!meta) {
    return { state: "available", rawAvailable: profile.resources[key] };
  }
  switch (key) {
    case "dryStrawKg":
      return {
        state: meta.dryStraw.status,
        rawAvailable: meta.dryStraw.status === "available" ? profile.resources.dryStrawKg : meta.dryStraw.status === "not_available" ? 0 : null
      };
    case "mulchKg":
      return {
        state: meta.mulch.status,
        rawAvailable: meta.mulch.status === "available" ? profile.resources.mulchKg : meta.mulch.status === "not_available" ? 0 : null
      };
    case "coveringSheets": {
      const states = [
        meta.tarpaulinSheets.status,
        meta.gunnyBags.status,
        meta.cropCoverMaterial.status
      ];
      if (states.includes("available")) {
        return { state: "available", rawAvailable: profile.resources.coveringSheets };
      }
      if (states.every((s) => s === "not_available")) {
        return { state: "not_available", rawAvailable: 0 };
      }
      return { state: "not_sure", rawAvailable: null };
    }
    case "fodderKg": {
      const states = [meta.dryFodder.status, meta.greenFodder.status];
      if (states.includes("available")) {
        return { state: "available", rawAvailable: profile.resources.fodderKg };
      }
      if (states.every((s) => s === "not_available")) {
        return { state: "not_available", rawAvailable: 0 };
      }
      return { state: "not_sure", rawAvailable: null };
    }
    case "labourUnits":
      return {
        state: meta.labour.status,
        rawAvailable: meta.labour.status === "available" ? profile.resources.labourUnits : meta.labour.status === "not_available" ? 0 : null
      };
    case "budgetInr":
      return {
        state: meta.budget.status,
        rawAvailable: meta.budget.status === "available" ? profile.resources.budgetInr : meta.budget.status === "not_available" ? 0 : null
      };
  }
}
function computeSafetyReserve(key, available, reservePct = 15) {
  if (available <= 0) return 0;
  const ratio = Math.min(0.4, Math.max(0.05, reservePct / 100));
  switch (key) {
    case "dryStrawKg":
      return Math.round(available * ratio);
    case "mulchKg":
      return Math.round(available * Math.min(0.2, ratio));
    case "coveringSheets":
      return available >= 3 ? Math.max(1, Math.floor(available * (ratio / 2))) : 0;
    case "fodderKg":
      return Math.round(available * Math.max(0.15, ratio));
    case "labourUnits":
      return available >= 2 ? 0.5 : 0;
    case "budgetInr":
      return Math.round(available * Math.max(0.2, ratio));
  }
}
function generateDeterministicWinterPlan(profile, options) {
  const resources = options?.resourceOverride ?? profile.resources;
  const reportedProblems = profile.problemReport?.problems ?? [];
  const safetyReservePct = profile.safetyReservePct ?? 15;
  let condition = profile.winterCondition;
  if (condition === "normal_winter" && reportedProblems.includes("frost_risk")) {
    condition = "frost_risk";
  } else if (condition === "normal_winter" && reportedProblems.includes("dense_fog")) {
    condition = "dense_fog";
  }
  const shelterType = profile.inventoryMeta?.shelterType;
  const shelterCondition = profile.inventoryMeta?.shelterCondition;
  const windSpeedKmh = options?.weatherContext?.windSpeedKmh;
  const reserveStraw = computeSafetyReserve("dryStrawKg", resources.dryStrawKg, safetyReservePct);
  const reserveMulch = computeSafetyReserve("mulchKg", resources.mulchKg, safetyReservePct);
  const reserveSheets = computeSafetyReserve("coveringSheets", resources.coveringSheets, safetyReservePct);
  const reserveFodder = computeSafetyReserve("fodderKg", resources.fodderKg, safetyReservePct);
  const reserveLabour = computeSafetyReserve("labourUnits", resources.labourUnits, safetyReservePct);
  const pool = {
    dryStrawKg: Math.max(0, roundToOne(resources.dryStrawKg - reserveStraw)),
    mulchKg: Math.max(0, roundToOne(resources.mulchKg - reserveMulch)),
    coveringSheets: Math.max(0, roundToOne(resources.coveringSheets - reserveSheets)),
    fodderKg: Math.max(0, roundToOne(resources.fodderKg - reserveFodder)),
    labourUnits: Math.max(0, roundToOne(resources.labourUnits - reserveLabour))
  };
  const rawLivestock = profile.livestock.map((l) => ({
    entry: l,
    evalResult: evaluateLivestockEntry(l, condition, shelterType, shelterCondition, windSpeedKmh)
  }));
  rawLivestock.sort((a, b) => b.evalResult.score - a.evalResult.score);
  const livestockPriorities = rawLivestock.map(({ entry, evalResult }) => {
    const { rule, score, needed, shelterNote } = evalResult;
    const alloc = rule.verifiedCalculationAvailable ? allocateBundle(pool, needed) : { allocated: {}, shortage: {}, status: "Guidance Only" };
    const combinedWhy = shelterNote ? {
      en: `${rule.reasonTemplate.en} ${shelterNote.en}`,
      hi: `${rule.reasonTemplate.hi} ${shelterNote.hi}`
    } : rule.reasonTemplate;
    return {
      livestockId: entry.id,
      animalType: translateAnimalName(entry.animalKey, entry.customAnimalName, entry.count, "en"),
      animalKey: entry.animalKey,
      count: entry.count,
      vulnerability: entry.vulnerability,
      riskCategory: riskFromScore(score),
      feasibilityStatus: alloc.status,
      priorityScore: score,
      visualGuideId: rule.visualGuideId,
      timingCategory: rule.timingCategory,
      winterRisk: combinedWhy,
      recommendedAction: rule.recommendation,
      actionSteps: rule.actionSteps,
      safetyWarning: rule.safetyNotes,
      fallbackAlternative: rule.fallbackAlternative,
      ruleId: rule.ruleId,
      sourceReference: rule.sourceReference,
      regionApplicability: rule.regionApplicability,
      verifiedCalculationAvailable: rule.verifiedCalculationAvailable,
      resourcesNeeded: needed,
      resourcesAllocated: alloc.allocated,
      remainingShortage: alloc.shortage
    };
  });
  const rawCrops = profile.crops.map((c) => ({
    entry: c,
    evalResult: evaluateCropEntry(c, condition, windSpeedKmh)
  }));
  rawCrops.sort((a, b) => b.evalResult.score - a.evalResult.score);
  const cropPriorities = rawCrops.map(({ entry, evalResult }) => {
    const { rule, score, needed, irrigationAdjustment } = evalResult;
    const alloc = rule.verifiedCalculationAvailable ? allocateBundle(pool, needed) : { allocated: {}, shortage: {}, status: "Guidance Only" };
    const combinedAction = irrigationAdjustment ? {
      en: `${rule.recommendation.en} ${irrigationAdjustment.en}`,
      hi: `${rule.recommendation.hi} ${irrigationAdjustment.hi}`
    } : rule.recommendation;
    return {
      cropId: entry.id,
      cropName: translateCropName(entry.cropKey, entry.customCropName, "en"),
      cropKey: entry.cropKey,
      areaAcres: entry.areaAcres,
      growthStage: entry.growthStage,
      irrigationAvailable: entry.irrigationAvailable ?? "not_sure",
      concern: entry.concern,
      riskCategory: riskFromScore(score),
      feasibilityStatus: alloc.status,
      priorityScore: score,
      visualGuideId: rule.visualGuideId,
      timingCategory: rule.timingCategory,
      reason: entry.concern?.trim() ? {
        en: `${rule.reasonTemplate.en} Noted farm concern: "${entry.concern.trim()}".`,
        hi: `${rule.reasonTemplate.hi} \u0926\u0930\u094D\u091C \u0916\u0947\u0924 \u091A\u093F\u0902\u0924\u093E: "${entry.concern.trim()}"\u0964`
      } : rule.reasonTemplate,
      recommendedAction: combinedAction,
      actionSteps: rule.actionSteps,
      safetyNote: rule.safetyNotes,
      fallbackAlternative: rule.fallbackAlternative,
      ruleId: rule.ruleId,
      sourceReference: rule.sourceReference,
      regionApplicability: rule.regionApplicability,
      verifiedCalculationAvailable: rule.verifiedCalculationAvailable,
      resourcesNeeded: needed,
      resourcesAllocated: alloc.allocated,
      remainingShortage: alloc.shortage
    };
  });
  const totalReq = {
    dryStrawKg: 0,
    mulchKg: 0,
    coveringSheets: 0,
    fodderKg: 0,
    labourUnits: 0
  };
  let hasUnverifiedCropRule = false;
  for (const l of livestockPriorities) {
    if (!l.verifiedCalculationAvailable) hasUnverifiedCropRule = true;
    totalReq.dryStrawKg += l.resourcesNeeded.dryStrawKg ?? 0;
    totalReq.coveringSheets += l.resourcesNeeded.coveringSheets ?? 0;
    totalReq.fodderKg += l.resourcesNeeded.fodderKg ?? 0;
    totalReq.labourUnits += l.resourcesNeeded.labourUnits ?? 0;
  }
  for (const c of cropPriorities) {
    if (!c.verifiedCalculationAvailable) hasUnverifiedCropRule = true;
    totalReq.mulchKg += c.resourcesNeeded.mulchKg ?? 0;
    totalReq.coveringSheets += c.resourcesNeeded.coveringSheets ?? 0;
    totalReq.labourUnits += c.resourcesNeeded.labourUnits ?? 0;
  }
  const gapMeta = [
    {
      key: "dryStrawKg",
      label: { en: "Dry Straw / Parali (Bedding)", hi: "\u0938\u0942\u0916\u093E \u092A\u0941\u0906\u0932 / \u092A\u0930\u093E\u0932\u0940 (\u092C\u093F\u091B\u093E\u0935\u0928)" },
      unit: { en: "kg", hi: "\u0915\u093F\u0917\u094D\u0930\u093E" },
      available: resources.dryStrawKg,
      required: roundWhole(totalReq.dryStrawKg),
      reserveFormulaDesc: {
        en: "Usable = Stock \u2212 15% morning re-bedding reserve",
        hi: "\u0909\u092A\u092F\u094B\u0917\u0940 \u092E\u093E\u0924\u094D\u0930\u093E = \u0915\u0941\u0932 \u0938\u094D\u091F\u0949\u0915 \u2212 \u0938\u0941\u092C\u0939 \u092C\u0926\u0932\u093E\u0935 \u0939\u0947\u0924\u0941 15% \u0906\u0930\u0915\u094D\u0937\u093F\u0924"
      },
      nextStepTight: {
        en: "Keep all dry straw strictly for calves and damp animal shed floors; do not spread in open fields.",
        hi: "\u0938\u093E\u0930\u093E \u0938\u0942\u0916\u093E \u092A\u0941\u0906\u0932 \u0915\u0947\u0935\u0932 \u092C\u091B\u0921\u093C\u094B\u0902 \u0935 \u0928\u092E \u092A\u0936\u0941 \u092C\u093E\u0921\u093C\u0947 \u0915\u0947 \u092B\u0930\u094D\u0936 \u0915\u0947 \u0932\u093F\u090F \u0930\u0916\u0947\u0902; \u0916\u0941\u0932\u0947 \u0916\u0947\u0924 \u092E\u0947\u0902 \u0928 \u0921\u093E\u0932\u0947\u0902\u0964"
      },
      nextStepOk: {
        en: "Dry straw covers 7-day livestock bedding plus morning replacement reserve.",
        hi: "\u0909\u092A\u0932\u092C\u094D\u0927 \u0938\u0942\u0916\u093E \u092A\u0941\u0906\u0932 7 \u0926\u093F\u0928 \u0915\u0947 \u092C\u093F\u091B\u093E\u0935\u0928 \u0914\u0930 \u0938\u0941\u092C\u0939 \u0915\u0947 \u0906\u0930\u0915\u094D\u0937\u093F\u0924 \u0938\u094D\u091F\u0949\u0915 \u0926\u094B\u0928\u094B\u0902 \u0915\u094B \u092A\u0942\u0930\u093E \u0915\u0930\u0924\u093E \u0939\u0948\u0964"
      },
      alternative: {
        en: "Request surplus straw via Village Cooperation or layer dry husk/gunny sacks under young animals.",
        hi: "\u0917\u093E\u0901\u0935 \u0938\u0939\u092F\u094B\u0917 \u0938\u0947 \u0905\u0924\u093F\u0930\u093F\u0915\u094D\u0924 \u092A\u0941\u0906\u0932 \u092E\u093E\u0902\u0917\u0947\u0902 \u092F\u093E \u092C\u091B\u0921\u093C\u094B\u0902 \u0915\u0947 \u0928\u0940\u091A\u0947 \u0938\u0942\u0916\u093E \u092D\u0942\u0938\u093E \u0935 \u091C\u0942\u091F \u092C\u094B\u0930\u0947 \u092C\u093F\u091B\u093E\u090F\u0902\u0964"
      }
    },
    {
      key: "coveringSheets",
      label: { en: "Tarpaulin, Gunny & Crop Covers", hi: "\u0924\u093F\u0930\u092A\u093E\u0932, \u092C\u094B\u0930\u0947 \u0935 \u092B\u0938\u0932 \u0915\u0935\u0930" },
      unit: { en: "sheets", hi: "\u091A\u093E\u0926\u0930\u0947\u0902/\u092A\u0930\u094D\u0926\u0947" },
      available: resources.coveringSheets,
      required: roundWhole(totalReq.coveringSheets),
      reserveFormulaDesc: {
        en: "Usable = Effective Sheets \u2212 1 emergency spare (if \u2265 3)",
        hi: "\u0909\u092A\u092F\u094B\u0917\u0940 \u092E\u093E\u0924\u094D\u0930\u093E = \u0915\u0941\u0932 \u091A\u093E\u0926\u0930\u0947\u0902 \u2212 1 \u0906\u092A\u093E\u0924\u0915\u093E\u0932\u0940\u0928 \u0905\u0924\u093F\u0930\u093F\u0915\u094D\u0924 (\u092F\u0926\u093F \u2265 3)"
      },
      nextStepTight: {
        en: "Hang covers on livestock shelter windward openings first, then highest-risk vegetable nursery beds.",
        hi: "\u0909\u092A\u0932\u092C\u094D\u0927 \u091A\u093E\u0926\u0930\u0947\u0902 \u092A\u0939\u0932\u0947 \u092A\u0936\u0941\u0936\u093E\u0932\u093E \u0915\u0940 \u0939\u0935\u093E \u0935\u093E\u0932\u0940 \u0926\u093F\u0936\u093E \u092E\u0947\u0902 \u0932\u0917\u093E\u090F\u0902, \u092B\u093F\u0930 \u0938\u0902\u0935\u0947\u0926\u0928\u0936\u0940\u0932 \u0928\u0930\u094D\u0938\u0930\u0940 \u0922\u0915\u0947\u0902\u0964"
      },
      nextStepOk: {
        en: "Available sheets cover shed windbreaks and low-tunnel nursery rows safely.",
        hi: "\u0909\u092A\u0932\u092C\u094D\u0927 \u091A\u093E\u0926\u0930\u0947\u0902 \u092A\u0936\u0941\u0936\u093E\u0932\u093E \u092A\u0930\u094D\u0926\u094B\u0902 \u0914\u0930 \u0928\u0930\u094D\u0938\u0930\u0940 \u0932\u094B-\u091F\u0928\u0932 \u0926\u094B\u0928\u094B\u0902 \u0915\u0947 \u0932\u093F\u090F \u092A\u0930\u094D\u092F\u093E\u092A\u094D\u0924 \u0939\u0948\u0902\u0964"
      },
      alternative: {
        en: "Borrow frost-night tarpaulins from Village Cooperation or erect paddy-straw thatch windscreens.",
        hi: "\u0917\u093E\u0901\u0935 \u0938\u0939\u092F\u094B\u0917 \u0938\u0947 \u092A\u093E\u0932\u0947 \u0915\u0940 \u0930\u093E\u0924 \u0915\u0947 \u0932\u093F\u090F \u0924\u093F\u0930\u092A\u093E\u0932 \u0909\u0927\u093E\u0930 \u0932\u0947\u0902 \u092F\u093E \u092A\u0941\u0906\u0932 \u0915\u0940 \u091F\u091F\u094D\u091F\u0940 \u0916\u0921\u093C\u0940 \u0915\u0930\u0947\u0902\u0964"
      }
    },
    {
      key: "mulchKg",
      label: { en: "Organic Mulch / Crop Cover Residue", hi: "\u091C\u0948\u0935\u093F\u0915 \u092E\u0932\u094D\u091A (\u092A\u0932\u0935\u093E\u0930)" },
      unit: { en: "kg", hi: "\u0915\u093F\u0917\u094D\u0930\u093E" },
      available: resources.mulchKg,
      required: roundWhole(totalReq.mulchKg),
      reserveFormulaDesc: {
        en: "Usable = Stock \u2212 10% wind-blow patch reserve",
        hi: "\u0909\u092A\u092F\u094B\u0917\u0940 \u092E\u093E\u0924\u094D\u0930\u093E = \u0915\u0941\u0932 \u0938\u094D\u091F\u0949\u0915 \u2212 10% \u092E\u0947\u0921\u093C \u092E\u0930\u092E\u094D\u092E\u0924 \u0906\u0930\u0915\u094D\u0937\u093F\u0924"
      },
      nextStepTight: {
        en: "Concentrate mulch around young nursery roots and outer windward potato ridges.",
        hi: "\u0909\u092A\u0932\u092C\u094D\u0927 \u092A\u0932\u0935\u093E\u0930 \u0915\u0947\u0935\u0932 \u0928\u0930\u094D\u0938\u0930\u0940 \u0915\u0940 \u091C\u0921\u093C\u094B\u0902 \u0914\u0930 \u092C\u093E\u0939\u0930\u0940 \u0906\u0932\u0942 \u092E\u0947\u0921\u093C\u094B\u0902 \u092A\u0930 \u0932\u0917\u093E\u090F\u0902\u0964"
      },
      nextStepOk: {
        en: "Organic mulch stock covers calculated nursery and border-ridge protection.",
        hi: "\u091C\u0948\u0935\u093F\u0915 \u092A\u0932\u0935\u093E\u0930 \u0928\u0930\u094D\u0938\u0930\u0940 \u0914\u0930 \u092C\u093E\u0939\u0930\u0940 \u092E\u0947\u0921\u093C\u094B\u0902 \u0915\u0940 \u0917\u0923\u0928\u093E \u0915\u0940 \u0917\u0908 \u0906\u0935\u0936\u094D\u092F\u0915\u0924\u093E \u092A\u0942\u0930\u0940 \u0915\u0930\u0924\u0940 \u0939\u0948\u0964"
      },
      alternative: {
        en: "Collect dry chaff, husk, or clean sugarcane trash from farm bunds as zero-cost mulch.",
        hi: "\u092C\u093F\u0928\u093E \u0916\u0930\u094D\u091A \u0915\u0947 \u0932\u093F\u090F \u092E\u0947\u0921\u093C \u092A\u0930 \u092E\u094C\u091C\u0942\u0926 \u0938\u0942\u0916\u0947 \u092A\u0924\u094D\u0924\u0947, \u092D\u0942\u0938\u093E \u092F\u093E \u0917\u0928\u094D\u0928\u0947 \u0915\u0940 \u0938\u0942\u0916\u0940 \u092A\u0924\u094D\u0924\u093F\u092F\u093E\u0902 \u0909\u092A\u092F\u094B\u0917 \u0915\u0930\u0947\u0902\u0964"
      }
    },
    {
      key: "fodderKg",
      label: { en: "Dry & Green Fodder Reserve", hi: "\u0938\u0942\u0916\u093E \u0935 \u0939\u0930\u093E \u091A\u093E\u0930\u093E \u092D\u0902\u0921\u093E\u0930" },
      unit: { en: "kg", hi: "\u0915\u093F\u0917\u094D\u0930\u093E" },
      available: resources.fodderKg,
      required: roundWhole(totalReq.fodderKg),
      reserveFormulaDesc: {
        en: "Usable = (Dry + 0.35\xD7Green) \u2212 20% fog-delay buffer",
        hi: "\u0909\u092A\u092F\u094B\u0917\u0940 \u092E\u093E\u0924\u094D\u0930\u093E = (\u0938\u0942\u0916\u093E + 0.35\xD7\u0939\u0930\u093E \u091A\u093E\u0930\u093E) \u2212 20% \u0915\u094B\u0939\u0930\u093E/\u092C\u093E\u0930\u093F\u0936 \u0906\u0930\u0915\u094D\u0937\u093F\u0924"
      },
      nextStepTight: {
        en: "Plan safe clean fodder top-up via Village Cooperation before prolonged fog halts grazing.",
        hi: "\u0932\u0902\u092C\u0947 \u0915\u094B\u0939\u0930\u0947 \u092E\u0947\u0902 \u091A\u0930\u093E\u0908 \u0930\u0941\u0915\u0928\u0947 \u0938\u0947 \u092A\u0939\u0932\u0947 \u0917\u093E\u0901\u0935 \u0938\u0939\u092F\u094B\u0917 \u0938\u0947 \u0938\u093E\u092B \u091A\u093E\u0930\u0947 \u0915\u0940 \u0935\u094D\u092F\u0935\u0938\u094D\u0925\u093E \u0915\u0930\u0947\u0902\u0964"
      },
      nextStepOk: {
        en: "Fodder stock covers 7-day maintenance needs plus a 20% weather-delay buffer.",
        hi: "\u091A\u093E\u0930\u093E \u0938\u094D\u091F\u0949\u0915 7 \u0926\u093F\u0928 \u0915\u0940 \u091C\u0930\u0942\u0930\u0924 \u0914\u0930 20% \u0905\u0924\u093F\u0930\u093F\u0915\u094D\u0924 \u092E\u094C\u0938\u092E \u092C\u092B\u0930 \u0915\u094B \u092A\u0942\u0930\u093E \u0915\u0930\u0924\u093E \u0939\u0948\u0964"
      },
      alternative: {
        en: "Source verified dry bhusa locally; never substitute unfamiliar or moldy waste fodder.",
        hi: "\u0938\u094D\u0925\u093E\u0928\u0940\u092F \u0938\u094D\u0924\u0930 \u092A\u0930 \u0938\u093E\u092B \u0938\u0942\u0916\u093E \u092D\u0942\u0938\u093E \u0932\u0947\u0902; \u0915\u092D\u0940 \u092D\u0940 \u092B\u092B\u0942\u0902\u0926 \u0932\u0917\u093E \u092F\u093E \u0916\u0930\u093E\u092C \u091A\u093E\u0930\u093E \u0928 \u0926\u0947\u0902\u0964"
      }
    },
    {
      key: "labourUnits",
      label: { en: "Available Labour (People / Days)", hi: "\u0909\u092A\u0932\u092C\u094D\u0927 \u0936\u094D\u0930\u092E (\u0935\u094D\u092F\u0915\u094D\u0924\u093F-\u0926\u093F\u0935\u0938)" },
      unit: { en: "person-days", hi: "\u0935\u094D\u092F\u0915\u094D\u0924\u093F-\u0926\u093F\u0935\u0938" },
      available: resources.labourUnits,
      required: roundToOne(totalReq.labourUnits),
      reserveFormulaDesc: {
        en: "Usable = Stock \u2212 0.5 day morning-after check reserve (if \u2265 2)",
        hi: "\u0909\u092A\u092F\u094B\u0917\u0940 \u092E\u093E\u0924\u094D\u0930\u093E = \u0915\u0941\u0932 \u0936\u094D\u0930\u092E \u2212 \u0938\u0941\u092C\u0939 \u091C\u093E\u0902\u091A \u0939\u0947\u0924\u0941 0.5 \u0926\u093F\u0928 \u0906\u0930\u0915\u094D\u0937\u093F\u0924"
      },
      nextStepTight: {
        en: "Complete calf bedding, shed curtains, and nursery covers before sunset; defer daytime tasks to tomorrow morning.",
        hi: "\u0938\u0942\u0930\u094D\u092F\u093E\u0938\u094D\u0924 \u0938\u0947 \u092A\u0939\u0932\u0947 \u092C\u091B\u0921\u093C\u093E \u092C\u093F\u091B\u093E\u0935\u0928, \u092A\u0930\u094D\u0926\u0947 \u0935 \u0928\u0930\u094D\u0938\u0930\u0940 \u0915\u0935\u0930 \u092A\u0942\u0930\u093E \u0915\u0930\u0947\u0902; \u092C\u093E\u0915\u0940 \u0915\u093E\u092E \u0915\u0932 \u0938\u0941\u092C\u0939 \u0915\u0930\u0947\u0902\u0964"
      },
      nextStepOk: {
        en: "Available hands are enough to finish evening setup before sunset and inspect fields at dawn.",
        hi: "\u0938\u0942\u0930\u094D\u092F\u093E\u0938\u094D\u0924 \u0938\u0947 \u092A\u0939\u0932\u0947 \u0938\u092D\u0940 \u0938\u0941\u0930\u0915\u094D\u0937\u093E \u0915\u093E\u0930\u094D\u092F \u0914\u0930 \u0938\u0941\u092C\u0939 \u0916\u0947\u0924 \u091C\u093E\u0902\u091A \u0915\u0930\u0928\u0947 \u0915\u0947 \u0932\u093F\u090F \u0936\u094D\u0930\u092E \u092A\u0930\u094D\u092F\u093E\u092A\u094D\u0924 \u0939\u0948\u0964"
      },
      alternative: {
        en: "Coordinate mutual Shramdaan (evening labour exchange) with a neighbor in Village Cooperation.",
        hi: "\u0917\u093E\u0901\u0935 \u0938\u0939\u092F\u094B\u0917 \u092E\u0947\u0902 \u092A\u0921\u093C\u094B\u0938\u0940 \u0915\u093F\u0938\u093E\u0928 \u0915\u0947 \u0938\u093E\u0925 \u0906\u092A\u0938\u0940 \u0936\u094D\u0930\u092E\u0926\u093E\u0928 (\u0936\u093E\u092E \u0915\u0940 \u092E\u0926\u0926) \u0915\u093E \u0938\u092E\u0928\u094D\u0935\u092F \u0915\u0930\u0947\u0902\u0964"
      }
    },
    {
      key: "budgetInr",
      label: { en: "Available Winter Prep Budget", hi: "\u0909\u092A\u0932\u092C\u094D\u0927 \u0928\u0915\u0926 \u092C\u091C\u091F" },
      unit: { en: "INR (\u20B9)", hi: "\u0930\u0941\u092A\u092F\u0947 (\u20B9)" },
      available: resources.budgetInr,
      required: null,
      reserveFormulaDesc: {
        en: "25% retained as household emergency contingency; local mandi prices vary.",
        hi: "25% \u0918\u0930\u0947\u0932\u0942 \u0906\u092A\u093E\u0924\u0915\u093E\u0932\u0940\u0928 \u0938\u0941\u0930\u0915\u094D\u0937\u093E \u0939\u0947\u0924\u0941 \u0906\u0930\u0915\u094D\u0937\u093F\u0924; \u0938\u094D\u0925\u093E\u0928\u0940\u092F \u0926\u0930\u0947\u0902 \u0905\u0932\u0917 \u0939\u094B\u0924\u0940 \u0939\u0948\u0902\u0964"
      },
      nextStepTight: {
        en: "Prioritize zero-cash actions (on-farm straw, light irrigation, gunny curtains) before purchasing materials.",
        hi: "\u092C\u093F\u0928\u093E \u0916\u0930\u094D\u091A \u0935\u093E\u0932\u0947 \u0909\u092A\u093E\u092F\u094B\u0902 (\u0916\u0947\u0924 \u0915\u093E \u092A\u0941\u0906\u0932, \u0939\u0932\u094D\u0915\u0940 \u0938\u093F\u0902\u091A\u093E\u0908, \u092A\u0941\u0930\u093E\u0928\u0947 \u092C\u094B\u0930\u0947) \u0915\u094B \u0938\u092C\u0938\u0947 \u092A\u0939\u0932\u0947 \u0905\u092A\u0928\u093E\u090F\u0902\u0964"
      },
      nextStepOk: {
        en: "Use emergency cash only to close physical shortages (fodder/sheets)\u2014never on unverified chemical sprays.",
        hi: "\u092C\u091C\u091F \u0915\u093E \u0909\u092A\u092F\u094B\u0917 \u0915\u0947\u0935\u0932 \u091A\u093E\u0930\u093E, \u092A\u0941\u0906\u0932 \u092F\u093E \u0924\u093F\u0930\u092A\u093E\u0932 \u0915\u0940 \u0935\u093E\u0938\u094D\u0924\u0935\u093F\u0915 \u0915\u092E\u0940 \u0926\u0942\u0930 \u0915\u0930\u0928\u0947 \u092E\u0947\u0902 \u0915\u0930\u0947\u0902\u0964"
      },
      alternative: {
        en: "Use Village Cooperation temporary sheet loans instead of buying new tarpaulins.",
        hi: "\u0928\u092F\u093E \u0924\u093F\u0930\u092A\u093E\u0932 \u0916\u0930\u0940\u0926\u0928\u0947 \u0915\u0947 \u092C\u091C\u093E\u092F \u0917\u093E\u0901\u0935 \u0938\u0939\u092F\u094B\u0917 \u0938\u0947 \u0905\u0938\u094D\u0925\u093E\u092F\u0940 \u0909\u0927\u093E\u0930 \u091A\u093E\u0926\u0930\u0947\u0902 \u092A\u094D\u0930\u093E\u092A\u094D\u0924 \u0915\u0930\u0947\u0902\u0964"
      }
    }
  ];
  const resourceGaps = gapMeta.map((item) => {
    const availState = options?.resourceOverride ? { state: "available", rawAvailable: item.available } : getAvailabilityState(profile, item.key);
    const safetyReserve = availState.rawAvailable === null ? 0 : computeSafetyReserve(item.key, item.available, safetyReservePct);
    const usableQuantity = availState.rawAvailable === null ? null : Math.max(0, roundToOne(item.available - safetyReserve));
    if (item.required === null) {
      return {
        resourceKey: item.key,
        label: item.label,
        unit: item.unit,
        availabilityState: availState.state,
        available: item.available,
        rawAvailable: availState.rawAvailable,
        required: null,
        safetyReserve,
        usableQuantity,
        shortage: 0,
        safeSurplus: 0,
        status: availState.state === "not_sure" ? "Not Sure" : "Guidance Only",
        hasUnverifiedPortion: true,
        formulaNote: item.reserveFormulaDesc,
        suggestedNextStep: item.available < 1e3 ? item.nextStepTight : item.nextStepOk,
        alternativeAction: item.alternative
      };
    }
    const req = item.required;
    const isNotSure = availState.state === "not_sure" || availState.rawAvailable === null;
    const shortage = isNotSure ? req : Math.max(0, roundToOne(req - (usableQuantity ?? 0)));
    const safeSurplus = isNotSure ? 0 : Math.max(0, roundToOne((usableQuantity ?? 0) - req));
    let status;
    if (isNotSure) {
      status = req === 0 ? "Guidance Only" : "Not Sure";
    } else if (req === 0) {
      status = hasUnverifiedCropRule ? "Guidance Only" : "Sufficient";
    } else if (shortage > 0) {
      status = "Shortage";
    } else if ((usableQuantity ?? 0) <= req * 1.15) {
      status = "Tight";
    } else {
      status = "Sufficient";
    }
    return {
      resourceKey: item.key,
      label: item.label,
      unit: item.unit,
      availabilityState: availState.state,
      available: item.available,
      rawAvailable: availState.rawAvailable,
      required: req,
      safetyReserve,
      usableQuantity,
      shortage,
      safeSurplus,
      status,
      hasUnverifiedPortion: hasUnverifiedCropRule && (item.key === "mulchKg" || item.key === "coveringSheets" || item.key === "labourUnits"),
      formulaNote: item.reserveFormulaDesc,
      suggestedNextStep: isNotSure ? {
        en: 'Quantity marked "Not Sure". Count your actual stock in Step 2 so shortage & surplus can be verified.',
        hi: '\u092E\u093E\u0924\u094D\u0930\u093E "\u0928\u093F\u0936\u094D\u091A\u093F\u0924 \u0928\u0939\u0940\u0902" \u0915\u0947 \u0930\u0942\u092A \u092E\u0947\u0902 \u0926\u0930\u094D\u091C \u0939\u0948\u0964 \u0938\u091F\u0940\u0915 \u0917\u0923\u0928\u093E \u0915\u0947 \u0932\u093F\u090F \u091A\u0930\u0923 2 \u092E\u0947\u0902 \u0905\u092A\u0928\u093E \u0935\u093E\u0938\u094D\u0924\u0935\u093F\u0915 \u0938\u094D\u091F\u0949\u0915 \u0926\u0930\u094D\u091C \u0915\u0930\u0947\u0902\u0964'
      } : shortage > 0 ? item.nextStepTight : item.nextStepOk,
      alternativeAction: item.alternative
    };
  });
  const combinedItems = [];
  for (const l of livestockPriorities) {
    const f = l.feasibilityStatus === "Feasible" ? "Ready" : l.feasibilityStatus === "Partially Covered" ? "Partial" : "Constrained";
    const enAnimal = translateAnimalName(l.animalKey, l.animalType, l.count, "en");
    const hiAnimalTitle = translateAnimalName(l.animalKey, l.animalType, l.count, "hi", true);
    const hiAnimalDisplay = translateAnimalName(l.animalKey, l.animalType, l.count, "hi", false);
    const enVuln = translateVulnerability(l.vulnerability, "en");
    const hiVuln = translateVulnerability(l.vulnerability, "hi");
    combinedItems.push({
      score: l.priorityScore,
      targetType: "livestock",
      targetName: `${l.count} ${enAnimal}`,
      targetLabel: {
        en: `${l.count} ${enAnimal} (${enVuln})`,
        hi: `${l.count} ${hiAnimalDisplay} (${hiVuln})`
      },
      visualGuideId: l.visualGuideId,
      timingCategory: l.timingCategory,
      title: {
        en: `Protect ${l.count} ${enAnimal} (${enVuln})`,
        hi: `${l.count} ${hiAnimalTitle} \u0915\u0940 \u0938\u0941\u0930\u0915\u094D\u0937\u093E \u0915\u0930\u0947\u0902`
      },
      instruction: l.recommendedAction,
      actionBullets: l.actionSteps,
      why: l.winterRisk,
      safety: l.safetyWarning,
      fallbackAlternative: l.fallbackAlternative,
      verifiedCalculationAvailable: l.verifiedCalculationAvailable,
      needed: l.resourcesNeeded,
      allocated: l.resourcesAllocated,
      shortage: l.remainingShortage,
      feasibility: f,
      ruleId: l.ruleId,
      sourceReference: l.sourceReference
    });
  }
  for (const c of cropPriorities) {
    const f = c.feasibilityStatus === "Feasible" || c.feasibilityStatus === "Guidance Only" ? "Ready" : c.feasibilityStatus === "Partially Covered" ? "Partial" : "Constrained";
    const enCrop = translateCropName(c.cropKey, c.cropName, "en");
    const hiCrop = translateCropName(c.cropKey, c.cropName, "hi");
    const enStage = translateGrowthStage(c.growthStage, "en");
    const hiStage = translateGrowthStage(c.growthStage, "hi");
    combinedItems.push({
      score: c.priorityScore,
      targetType: "crop",
      targetName: `${enCrop} (${c.areaAcres} ac)`,
      targetLabel: {
        en: `${enCrop} (${c.areaAcres} ac \xB7 ${enStage})`,
        hi: `${hiCrop} (${c.areaAcres} \u090F\u0915\u0921\u093C \xB7 ${hiStage})`
      },
      visualGuideId: c.visualGuideId,
      timingCategory: c.timingCategory,
      title: {
        en: `Protect ${enCrop} \u2014 ${c.areaAcres} ac (${enStage})`,
        hi: `${hiCrop} (${c.areaAcres} \u090F\u0915\u0921\u093C) \u0915\u0940 \u0938\u0941\u0930\u0915\u094D\u0937\u093E \u0915\u0930\u0947\u0902`
      },
      instruction: c.recommendedAction,
      actionBullets: c.actionSteps,
      why: c.reason,
      safety: c.safetyNote,
      fallbackAlternative: c.fallbackAlternative,
      verifiedCalculationAvailable: c.verifiedCalculationAvailable,
      needed: c.resourcesNeeded,
      allocated: c.resourcesAllocated,
      shortage: c.remainingShortage,
      feasibility: f,
      ruleId: c.ruleId,
      sourceReference: c.sourceReference
    });
  }
  combinedItems.sort((a, b) => b.score - a.score);
  const prioritySequence = combinedItems.map((item, index) => {
    const tier = item.score >= 85 ? "Immediate" : item.score >= 65 ? "High Priority" : "Preventive";
    return {
      id: `step-${index + 1}-${item.ruleId}`,
      order: index + 1,
      tier,
      targetType: item.targetType,
      targetName: item.targetName,
      targetLabel: item.targetLabel,
      visualGuideId: item.visualGuideId,
      timingCategory: item.timingCategory,
      timingLabel: getTimingLabel(item.timingCategory),
      title: item.title,
      instruction: item.instruction,
      actionBullets: item.actionBullets,
      whyThisPriority: item.why,
      requiredSummary: {
        en: item.verifiedCalculationAvailable ? formatBundleText(item.needed, "en") : "Guidance only (no fixed per-acre material ratio calculated)",
        hi: item.verifiedCalculationAvailable ? formatBundleText(item.needed, "hi") : "\u0915\u0947\u0935\u0932 \u092E\u093E\u0930\u094D\u0917\u0926\u0930\u094D\u0936\u0928 (\u0928\u093F\u0936\u094D\u091A\u093F\u0924 \u092A\u094D\u0930\u0924\u093F-\u090F\u0915\u0921\u093C \u0938\u093E\u092E\u0917\u094D\u0930\u0940 \u0905\u0928\u0941\u092A\u093E\u0924 \u0932\u093E\u0917\u0942 \u0928\u0939\u0940\u0902)"
      },
      availableSummary: {
        en: item.verifiedCalculationAvailable ? formatBundleText(item.allocated, "en") : "Routine field care & monitoring",
        hi: item.verifiedCalculationAvailable ? formatBundleText(item.allocated, "hi") : "\u0928\u093F\u092F\u092E\u093F\u0924 \u0926\u0947\u0916\u092D\u093E\u0932 \u0914\u0930 \u0928\u093F\u0917\u0930\u093E\u0928\u0940"
      },
      shortageSummary: {
        en: item.verifiedCalculationAvailable ? formatBundleText(item.shortage, "en") : "None calculated",
        hi: item.verifiedCalculationAvailable ? formatBundleText(item.shortage, "hi") : "\u0915\u094B\u0908 \u0915\u092E\u0940 \u0917\u0923\u0928\u093E \u0928\u0939\u0940\u0902"
      },
      fallbackAlternative: item.fallbackAlternative,
      verifiedCalculationAvailable: item.verifiedCalculationAvailable,
      safetyWarning: item.safety,
      feasibility: item.feasibility,
      ruleId: item.ruleId,
      sourceReference: item.sourceReference
    };
  });
  if (options?.latestObservation && (options.latestObservation.shelterBeddingCondition !== "dry" || options.latestObservation.cropCondition !== "good" || options.latestObservation.nurseryCondition !== "good" || options.latestObservation.animalCondition !== "good")) {
    prioritySequence.unshift({
      id: `step-0-morning-followup-${options.latestObservation.id}`,
      order: 1,
      tier: "Immediate",
      targetType: "resource",
      targetName: "Morning-After Follow-Up",
      targetLabel: {
        en: "Morning-After Follow-Up",
        hi: "\u0938\u0941\u092C\u0939 \u0915\u0940 \u091C\u093E\u0902\u091A \u0915\u093E \u0938\u0941\u0927\u093E\u0930 \u0915\u093E\u0930\u094D\u092F"
      },
      visualGuideId: options.latestObservation.shelterBeddingCondition !== "dry" ? "calf_shelter" : "fog_inspection",
      timingCategory: "before_sunset",
      timingLabel: getTimingLabel("before_sunset"),
      title: {
        en: "Morning-After Observation Follow-Up",
        hi: "\u092A\u093F\u091B\u0932\u0940 \u0938\u0941\u092C\u0939 \u0915\u0940 \u091C\u093E\u0902\u091A \u0915\u0947 \u0905\u0928\u0941\u0938\u093E\u0930 \u0938\u0941\u0927\u093E\u0930 \u0915\u093E\u0930\u094D\u092F"
      },
      instruction: options.latestObservation.nextNightAdjustment,
      actionBullets: [
        options.latestObservation.nextNightAdjustment,
        {
          en: "Re-check vulnerable beds and shelter dryness 1 hour before dusk; consult your local KVK or veterinarian if symptoms persist.",
          hi: "\u0938\u0942\u0930\u094D\u092F\u093E\u0938\u094D\u0924 \u0938\u0947 1 \u0918\u0902\u091F\u093E \u092A\u0939\u0932\u0947 \u0938\u0902\u0935\u0947\u0926\u0928\u0936\u0940\u0932 \u0915\u094D\u092F\u093E\u0930\u093F\u092F\u094B\u0902 \u0935 \u0906\u0936\u094D\u0930\u092F \u0915\u0947 \u0938\u0942\u0916\u0947\u092A\u0928 \u0915\u0940 \u0926\u094B\u092C\u093E\u0930\u093E \u091C\u093E\u0902\u091A \u0915\u0930\u0947\u0902; \u0938\u092E\u0938\u094D\u092F\u093E \u092C\u0928\u0940 \u0930\u0939\u0947 \u0924\u094B KVK \u092F\u093E \u092A\u0936\u0941 \u091A\u093F\u0915\u093F\u0924\u094D\u0938\u0915 \u0938\u0947 \u0938\u0932\u093E\u0939 \u0932\u0947\u0902\u0964"
        }
      ],
      whyThisPriority: {
        en: "Recorded from your latest Morning-After Check log to adjust tonight\u2019s preparation.",
        hi: "\u0906\u091C \u0930\u093E\u0924 \u0915\u0940 \u0924\u0948\u092F\u093E\u0930\u0940 \u0938\u0941\u0927\u093E\u0930\u0928\u0947 \u0915\u0947 \u0932\u093F\u090F \u0906\u092A\u0915\u0940 \u092A\u093F\u091B\u0932\u0940 \u0938\u0941\u092C\u0939 \u0915\u0940 \u091C\u093E\u0902\u091A \u0915\u0947 \u0906\u0927\u093E\u0930 \u092A\u0930 \u091C\u094B\u0921\u093C\u093E \u0917\u092F\u093E\u0964"
      },
      requiredSummary: {
        en: "Use your 15% dry straw & spare cover reserve",
        hi: "\u0905\u092A\u0928\u093E 15% \u0906\u0930\u0915\u094D\u0937\u093F\u0924 \u0938\u0942\u0916\u093E \u092A\u0941\u0906\u0932 \u0935 \u0905\u0924\u093F\u0930\u093F\u0915\u094D\u0924 \u0915\u0935\u0930 \u0909\u092A\u092F\u094B\u0917 \u0915\u0930\u0947\u0902"
      },
      availableSummary: {
        en: `${reserveStraw} kg straw reserve`,
        hi: `${reserveStraw} \u0915\u093F\u0917\u094D\u0930\u093E \u0906\u0930\u0915\u094D\u0937\u093F\u0924 \u092A\u0941\u0906\u0932`
      },
      shortageSummary: { en: "Check reserve stock", hi: "\u0906\u0930\u0915\u094D\u0937\u093F\u0924 \u0938\u094D\u091F\u0949\u0915 \u091C\u093E\u0902\u091A\u0947\u0902" },
      fallbackAlternative: {
        en: "Use elevated dry slats or temporary windward gunny curtains if straw reserve is exhausted.",
        hi: "\u0906\u0930\u0915\u094D\u0937\u093F\u0924 \u092A\u0941\u0906\u0932 \u0916\u0924\u094D\u092E \u0939\u094B\u0928\u0947 \u092A\u0930 \u090A\u0902\u091A\u0947 \u0938\u0942\u0916\u0947 \u0924\u0916\u094D\u0924 \u092F\u093E \u091C\u0942\u091F \u092C\u094B\u0930\u0947 \u0915\u093E \u092A\u0930\u094D\u0926\u093E \u0932\u0917\u093E\u090F\u0902\u0964"
      },
      verifiedCalculationAvailable: false,
      safetyWarning: {
        en: "ADVISORY NOTE: KhetKavach adjusts preparation steps based on your notes\u2014it does not diagnose crop or animal diseases.",
        hi: "\u0938\u0932\u093E\u0939 \u0928\u094B\u091F: \u0916\u0947\u0924\u0915\u0935\u091A \u0915\u0947\u0935\u0932 \u0906\u092A\u0915\u0947 \u0905\u0935\u0932\u094B\u0915\u0928 \u0915\u0947 \u0906\u0927\u093E\u0930 \u092A\u0930 \u0924\u0948\u092F\u093E\u0930\u0940 \u0915\u094D\u0930\u092E \u0938\u092E\u093E\u092F\u094B\u091C\u093F\u0924 \u0915\u0930\u0924\u093E \u0939\u0948\u2014\u092F\u0939 \u0915\u093F\u0938\u0940 \u0930\u094B\u0917 \u0915\u093E \u0928\u093F\u0926\u093E\u0928 \u0928\u0939\u0940\u0902 \u0915\u0930\u0924\u093E\u0964"
      },
      feasibility: "Ready",
      ruleId: "KK-MORNING-FOLLOWUP",
      sourceReference: "Morning-After Farm Inspection Log"
    });
    prioritySequence.forEach((s, i) => {
      s.order = i + 1;
    });
  }
  const activeReported = reportedProblems.filter((p) => p !== "none_currently");
  if (activeReported.length > 0) {
    const hasLivestockChill = activeReported.includes("livestock_chilled") || activeReported.includes("shelter_shortage");
    const hasYellowingOrCold = activeReported.includes("leaves_yellowing") || activeReported.includes("cold_effect_plants");
    if (hasLivestockChill && profile.livestock.length > 0) {
      prioritySequence.unshift({
        id: "step-problem-livestock-chill",
        order: 1,
        tier: "Immediate",
        targetType: "problem",
        targetName: "Reported Livestock Cold Stress",
        targetLabel: {
          en: "Reported Livestock Cold Stress",
          hi: "\u092A\u0936\u0941\u0913\u0902 \u092E\u0947\u0902 \u0920\u0902\u0921 \u0915\u093E \u0905\u0938\u0930"
        },
        visualGuideId: "calf_shelter",
        timingCategory: "before_sunset",
        timingLabel: getTimingLabel("before_sunset"),
        title: {
          en: "Immediate Relief for Chilled Livestock (Draft & Wet-Floor Check)",
          hi: "\u0920\u0902\u0921 \u0938\u0947 \u092A\u094D\u0930\u092D\u093E\u0935\u093F\u0924 \u092A\u0936\u0941\u0913\u0902 \u0915\u0947 \u0932\u093F\u090F \u0924\u0924\u094D\u0915\u093E\u0932 \u0906\u0936\u094D\u0930\u092F \u0935 \u092C\u093F\u091B\u093E\u0935\u0928 \u0938\u0941\u0927\u093E\u0930"
        },
        instruction: {
          en: "Move shivering or chilled animals away from drafts immediately, replace wet floor straw, offer lukewarm water, and call a veterinarian if lethargy persists.",
          hi: "\u0915\u0902\u092A\u0915\u0902\u092A\u0940 \u092F\u093E \u0920\u0902\u0921 \u091D\u0947\u0932 \u0930\u0939\u0947 \u092A\u0936\u0941\u0913\u0902 \u0915\u094B \u0924\u0941\u0930\u0902\u0924 \u0939\u0935\u093E \u0915\u0940 \u0938\u0940\u0927\u0940 \u0927\u093E\u0930 \u0938\u0947 \u0939\u091F\u093E\u0915\u0930 \u0938\u0942\u0916\u0947 \u092A\u0941\u0906\u0932 \u092A\u0930 \u0932\u093E\u090F\u0902, \u0917\u0941\u0928\u0917\u0941\u0928\u093E \u092A\u093E\u0928\u0940 \u0926\u0947\u0902 \u0914\u0930 \u0938\u0941\u0938\u094D\u0924\u0940 \u092C\u0928\u0940 \u0930\u0939\u0928\u0947 \u092A\u0930 \u092A\u0936\u0941 \u091A\u093F\u0915\u093F\u0924\u094D\u0938\u0915 \u0915\u094B \u0926\u093F\u0916\u093E\u090F\u0902\u0964"
        },
        actionBullets: [
          {
            en: "Seal lower windward openings with jute sacks or tarpaulin while keeping top 20 cm ventilated.",
            hi: "\u0928\u0940\u091A\u0947 \u0915\u0940 \u0920\u0902\u0921\u0940 \u0939\u0935\u093E \u0930\u094B\u0915\u0928\u0947 \u0939\u0947\u0924\u0941 \u092C\u094B\u0930\u0947/\u0924\u093F\u0930\u092A\u093E\u0932 \u0932\u0917\u093E\u090F\u0902, \u092A\u0930 \u090A\u092A\u0930 \u0938\u0947 20 \u0938\u0947\u092E\u0940 \u0939\u0935\u093E \u0928\u093F\u0915\u093E\u0938\u0940 \u0916\u0941\u0932\u0940 \u0930\u0916\u0947\u0902\u0964"
          },
          {
            en: "Verify drinking water is clean and lukewarm\u2014never ice-cold.",
            hi: "\u092A\u0940\u0928\u0947 \u0915\u093E \u092A\u093E\u0928\u0940 \u0938\u093E\u092B \u0914\u0930 \u0939\u0932\u094D\u0915\u093E \u0917\u0941\u0928\u0917\u0941\u0928\u093E \u0930\u0916\u0947\u0902\u0964"
          }
        ],
        whyThisPriority: {
          en: "Added because you reported livestock cold stress or shelter shortage in Step 3.",
          hi: "\u0906\u092A\u0928\u0947 \u091A\u0930\u0923 3 \u092E\u0947\u0902 \u092A\u0936\u0941\u0913\u0902 \u0915\u094B \u0920\u0902\u0921 \u0932\u0917\u0928\u0947 \u092F\u093E \u0906\u0936\u094D\u0930\u092F \u0915\u092E\u0940 \u0915\u0940 \u0938\u092E\u0938\u094D\u092F\u093E \u0926\u0930\u094D\u091C \u0915\u0940 \u0939\u0948\u0964"
        },
        requiredSummary: {
          en: "Priority use of dry straw & shelter curtains",
          hi: "\u0909\u092A\u0932\u092C\u094D\u0927 \u0938\u0942\u0916\u0947 \u092A\u0941\u0906\u0932 \u0935 \u092A\u0930\u094D\u0926\u094B\u0902 \u0915\u093E \u092A\u094D\u0930\u093E\u0925\u092E\u093F\u0915\u0924\u093E \u0909\u092A\u092F\u094B\u0917"
        },
        availableSummary: {
          en: `${resources.dryStrawKg} kg straw \xB7 ${resources.coveringSheets} sheets`,
          hi: `${resources.dryStrawKg} \u0915\u093F\u0917\u094D\u0930\u093E \u092A\u0941\u0906\u0932 \xB7 ${resources.coveringSheets} \u091A\u093E\u0926\u0930\u0947\u0902`
        },
        shortageSummary: {
          en: resources.dryStrawKg < 20 ? "Need dry straw via Village" : "Ready to act immediately",
          hi: resources.dryStrawKg < 20 ? "\u0917\u093E\u0901\u0935 \u0938\u0939\u092F\u094B\u0917 \u0938\u0947 \u0938\u0942\u0916\u093E \u092A\u0941\u0906\u0932 \u092E\u093E\u0902\u0917\u0947\u0902" : "\u0924\u0941\u0930\u0902\u0924 \u0915\u0930\u0928\u0947 \u092F\u094B\u0917\u094D\u092F"
        },
        fallbackAlternative: {
          en: "If straw is out, raise animals onto dry wooden slats or thick folded dry jute sacks.",
          hi: "\u092A\u0941\u0906\u0932 \u0915\u092E \u0939\u094B\u0928\u0947 \u092A\u0930 \u0938\u0942\u0916\u0947 \u0924\u0916\u094D\u0924 \u092F\u093E \u092E\u094B\u091F\u0947 \u091C\u0942\u091F \u0915\u0947 \u092C\u094B\u0930\u0947 \u0928\u0940\u091A\u0947 \u092C\u093F\u091B\u093E\u090F\u0902\u0964"
        },
        verifiedCalculationAvailable: false,
        safetyWarning: {
          en: "MEDICAL DISCLAIMER: KhetKavach provides shelter preparedness steps only\u2014it does not provide veterinary diagnosis or medication.",
          hi: "\u091A\u093F\u0915\u093F\u0924\u094D\u0938\u093E \u0905\u0938\u094D\u0935\u0940\u0915\u0930\u0923: \u0916\u0947\u0924\u0915\u0935\u091A \u0915\u0947\u0935\u0932 \u0906\u0936\u094D\u0930\u092F \u0938\u0941\u0930\u0915\u094D\u0937\u093E \u092E\u093E\u0930\u094D\u0917\u0926\u0930\u094D\u0936\u0928 \u0926\u0947\u0924\u093E \u0939\u0948\u2014\u092F\u0939 \u0915\u094B\u0908 \u092A\u0936\u0941 \u0930\u094B\u0917 \u0928\u093F\u0926\u093E\u0928 \u092F\u093E \u0926\u0935\u093E \u0928\u0939\u0940\u0902 \u092C\u0924\u093E\u0924\u093E\u0964"
        },
        feasibility: resources.dryStrawKg > 0 || resources.coveringSheets > 0 ? "Ready" : "Constrained",
        ruleId: "KK-PROB-LIVESTOCK-CHILL",
        sourceReference: "Farmer-Reported Cold Stress Escalation"
      });
    }
    if (hasYellowingOrCold && profile.crops.length > 0) {
      prioritySequence.push({
        id: "step-problem-crop-cold",
        order: prioritySequence.length + 1,
        tier: "High Priority",
        targetType: "problem",
        targetName: "Reported Plant Yellowing / Cold Stress",
        targetLabel: {
          en: "Reported Plant Yellowing / Cold Stress",
          hi: "\u092B\u0938\u0932 \u092A\u0940\u0932\u0940 \u092A\u0921\u093C\u0928\u093E / \u0920\u0902\u0921 \u0915\u093E \u0905\u0938\u0930"
        },
        visualGuideId: "fog_inspection",
        timingCategory: "morning",
        timingLabel: getTimingLabel("morning"),
        title: {
          en: "Field Inspection & Drainage Check for Yellowing / Cold-Affected Leaves",
          hi: "\u092A\u0940\u0932\u0940 \u092A\u0921\u093C\u0924\u0940 \u092F\u093E \u0920\u0902\u0921 \u0938\u0947 \u092A\u094D\u0930\u092D\u093E\u0935\u093F\u0924 \u092B\u0938\u0932 \u0915\u0940 \u091C\u0921\u093C-\u0928\u093F\u0915\u093E\u0938\u0940 \u0935 KVK \u091C\u093E\u0902\u091A"
        },
        instruction: {
          en: "Inspect soil moisture and root drainage in yellowing patches before adding fertilizer or irrigation, and share your crop photo directly with your local KVK expert rather than guessing chemical sprays.",
          hi: "\u092A\u0940\u0932\u0947 \u092A\u0921\u093C\u0924\u0947 \u0939\u093F\u0938\u094D\u0938\u094B\u0902 \u092E\u0947\u0902 \u0916\u093E\u0926 \u092F\u093E \u0938\u093F\u0902\u091A\u093E\u0908 \u0921\u093E\u0932\u0928\u0947 \u0938\u0947 \u092A\u0939\u0932\u0947 \u092E\u093F\u091F\u094D\u091F\u0940 \u0915\u0940 \u0928\u092E\u0940 \u0935 \u091C\u0932 \u0928\u093F\u0915\u093E\u0938\u0940 \u091C\u093E\u0902\u091A\u0947\u0902, \u0914\u0930 \u092C\u093F\u0928\u093E \u0905\u0928\u0941\u092E\u093E\u0928 \u0915\u0947 \u0938\u094D\u092A\u094D\u0930\u0947 \u0915\u0930\u0928\u0947 \u0915\u0947 \u092C\u091C\u093E\u092F \u0938\u094D\u0925\u093E\u0928\u0940\u092F KVK \u0935\u093F\u0936\u0947\u0937\u091C\u094D\u091E \u0915\u094B \u092B\u0938\u0932 \u0926\u093F\u0916\u093E\u090F\u0902\u0964"
        },
        actionBullets: [
          {
            en: "Check if excess cold moisture/waterlogging is stressing roots; open field drainage outlets where soil is soggy.",
            hi: "\u0926\u0947\u0916\u0947\u0902 \u0915\u093F \u0915\u0939\u0940\u0902 \u091C\u0921\u093C\u094B\u0902 \u092E\u0947\u0902 \u0905\u0927\u093F\u0915 \u0928\u092E\u0940 \u092F\u093E \u091C\u0932\u092D\u0930\u093E\u0935 \u0924\u094B \u0928\u0939\u0940\u0902 \u0939\u0948; \u0917\u0940\u0932\u0940 \u0915\u094D\u092F\u093E\u0930\u093F\u092F\u094B\u0902 \u0938\u0947 \u092A\u093E\u0928\u0940 \u0928\u093F\u0915\u093E\u0938\u0940 \u0916\u094B\u0932\u0947\u0902\u0964"
          },
          {
            en: "Inspect foliage underside once morning fog clears and document patches for KVK/agro-advisor review.",
            hi: "\u0915\u094B\u0939\u0930\u093E \u091B\u0902\u091F\u0928\u0947 \u092A\u0930 \u092A\u0924\u094D\u0924\u093F\u092F\u094B\u0902 \u0915\u0940 \u0928\u093F\u091A\u0932\u0940 \u0938\u0924\u0939 \u0926\u0947\u0916\u0947\u0902 \u0914\u0930 KVK \u0938\u0932\u093E\u0939\u0915\u093E\u0930 \u0915\u094B \u0926\u093F\u0916\u093E\u0928\u0947 \u0939\u0947\u0924\u0941 \u0935\u093F\u0935\u0930\u0923 \u0938\u0939\u0947\u091C\u0947\u0902\u0964"
          }
        ],
        whyThisPriority: {
          en: "Added because you reported leaf yellowing or visible cold effects on plants in Step 3.",
          hi: "\u0906\u092A\u0928\u0947 \u091A\u0930\u0923 3 \u092E\u0947\u0902 \u092A\u0924\u094D\u0924\u093F\u092F\u094B\u0902 \u0915\u0947 \u092A\u0940\u0932\u0947 \u092A\u0921\u093C\u0928\u0947 \u092F\u093E \u092A\u094C\u0927\u094B\u0902 \u092A\u0930 \u0920\u0902\u0921 \u0915\u0947 \u0905\u0938\u0930 \u0915\u0940 \u0938\u0942\u091A\u0928\u093E \u0926\u0930\u094D\u091C \u0915\u0940 \u0939\u0948\u0964"
        },
        requiredSummary: {
          en: "Field walk + drainage spade check",
          hi: "\u0916\u0947\u0924 \u0928\u093F\u0930\u0940\u0915\u094D\u0937\u0923 \u0935 \u091C\u0932 \u0928\u093F\u0915\u093E\u0938\u0940 \u0938\u092B\u093E\u0908"
        },
        availableSummary: {
          en: `${resources.labourUnits} person-days labour`,
          hi: `${resources.labourUnits} \u0935\u094D\u092F\u0915\u094D\u0924\u093F-\u0926\u093F\u0935\u0938 \u0936\u094D\u0930\u092E`
        },
        shortageSummary: { en: "No material purchase required first", hi: "\u092A\u0939\u0932\u0947 \u0915\u093F\u0938\u0940 \u0916\u0930\u0940\u0926 \u0915\u0940 \u0906\u0935\u0936\u094D\u092F\u0915\u0924\u093E \u0928\u0939\u0940\u0902" },
        fallbackAlternative: {
          en: "Avoid evening irrigation in yellowing plots during foggy or waterlogged weather until soil drains.",
          hi: "\u0915\u094B\u0939\u0930\u0947 \u092F\u093E \u0917\u0940\u0932\u0947\u092A\u0928 \u092E\u0947\u0902 \u092A\u0940\u0932\u0940 \u092A\u0921\u093C\u0924\u0940 \u092B\u0938\u0932 \u092E\u0947\u0902 \u0905\u0924\u093F\u0930\u093F\u0915\u094D\u0924 \u0936\u093E\u092E \u0915\u0940 \u0938\u093F\u0902\u091A\u093E\u0908 \u0928 \u0915\u0930\u0947\u0902\u0964"
        },
        verifiedCalculationAvailable: false,
        safetyWarning: {
          en: "NO DIAGNOSIS CLAIM: Leaf yellowing can stem from cold stress, nutrient deficiency, drainage issues, or disease. Consult KVK before chemical application.",
          hi: "\u0930\u094B\u0917 \u0928\u093F\u0926\u093E\u0928 \u0905\u0938\u094D\u0935\u0940\u0915\u0930\u0923: \u092A\u0924\u094D\u0924\u093F\u092F\u093E\u0902 \u092A\u0940\u0932\u0940 \u092A\u0921\u093C\u0928\u0947 \u0915\u0947 \u0915\u0908 \u0915\u093E\u0930\u0923 (\u0920\u0902\u0921, \u091C\u0932\u092D\u0930\u093E\u0935, \u092A\u094B\u0937\u0915 \u0924\u0924\u094D\u0935 \u092F\u093E \u0930\u094B\u0917) \u0939\u094B \u0938\u0915\u0924\u0947 \u0939\u0948\u0902\u0964 \u0915\u093F\u0938\u0940 \u092D\u0940 \u0926\u0935\u093E \u0938\u0947 \u092A\u0939\u0932\u0947 KVK \u0938\u0947 \u092A\u0941\u0937\u094D\u091F\u093F \u0915\u0930\u0947\u0902\u0964"
        },
        feasibility: "Ready",
        ruleId: "KK-PROB-CROP-SYMPTOM",
        sourceReference: "Farmer-Reported Crop Observation Boundary Rule"
      });
    }
    prioritySequence.forEach((s, i) => {
      s.order = i + 1;
    });
  }
  const topScore = Math.max(
    0,
    ...livestockPriorities.map((l) => l.priorityScore),
    ...cropPriorities.map((c) => c.priorityScore)
  );
  const overallRiskLevel = profile.crops.length === 0 && profile.livestock.length === 0 ? "Low" : riskFromScore(topScore);
  return {
    id: `plan-${Date.now()}`,
    farmProfileId: profile.id,
    generatedAt: (/* @__PURE__ */ new Date()).toISOString(),
    winterCondition: condition,
    overallRiskLevel,
    weatherContextUsed: options?.weatherContext,
    reportedProblemsUsed: reportedProblems,
    cropPriorities,
    livestockPriorities,
    resourceGaps,
    prioritySequence,
    safetyDisclaimer: {
      en: "Preparedness Guidance Only: Calculations transparently separate your saved stock, safety reserves, and verified extension rule requirements. KhetKavach does not invent yield-loss percentages, diagnose diseases, or replace local KVK and veterinary advice.",
      hi: "\u0915\u0947\u0935\u0932 \u0924\u0948\u092F\u093E\u0930\u0940 \u092E\u093E\u0930\u094D\u0917\u0926\u0930\u094D\u0936\u0928: \u0917\u0923\u0928\u093E \u092E\u0947\u0902 \u0906\u092A\u0915\u093E \u0909\u092A\u0932\u092C\u094D\u0927 \u0938\u094D\u091F\u0949\u0915, \u0938\u0941\u0930\u0915\u094D\u0937\u093E \u0906\u0930\u0915\u094D\u0937\u093F\u0924 \u0939\u093F\u0938\u094D\u0938\u093E \u0914\u0930 \u0938\u0924\u094D\u092F\u093E\u092A\u093F\u0924 \u0915\u0943\u0937\u093F \u0928\u093F\u092F\u092E \u0938\u094D\u092A\u0937\u094D\u091F \u0930\u0942\u092A \u0938\u0947 \u0905\u0932\u0917 \u0926\u093F\u0916\u093E\u090F \u0917\u090F \u0939\u0948\u0902\u0964 \u0916\u0947\u0924\u0915\u0935\u091A \u0909\u092A\u091C \u0928\u0941\u0915\u0938\u093E\u0928 \u0915\u093E \u0905\u0928\u0941\u092E\u093E\u0928 \u092F\u093E \u0930\u094B\u0917 \u0928\u093F\u0926\u093E\u0928 \u0928\u0939\u0940\u0902 \u0915\u0930\u0924\u093E \u0914\u0930 \u0938\u094D\u0925\u093E\u0928\u0940\u092F KVK \u0935 \u092A\u0936\u0941 \u091A\u093F\u0915\u093F\u0924\u094D\u0938\u0915 \u0915\u093E \u0938\u094D\u0925\u093E\u0928 \u0928\u0939\u0940\u0902 \u0932\u0947\u0924\u093E\u0964"
    },
    engineMode: options?.engineMode ?? "local",
    isDemo: options?.isDemo
  };
}

// aws/lambda-handler.ts
var CORS_HEADERS = {
  "Content-Type": "application/json"
};
function respond(statusCode, data) {
  return {
    statusCode,
    headers: CORS_HEADERS,
    body: JSON.stringify(data)
  };
}
var HttpError = class extends Error {
  statusCode;
  constructor(statusCode, message) {
    super(message);
    this.statusCode = statusCode;
  }
};
function isValidFarmProfile(input) {
  if (!input || typeof input !== "object") return false;
  const p = input;
  if (!p.location || typeof p.location.state !== "string" || !p.location.state.trim()) return false;
  if (typeof p.location.district !== "string" || !p.location.district.trim()) return false;
  if (!Array.isArray(p.crops) || !Array.isArray(p.livestock)) return false;
  if (p.crops.length === 0 && p.livestock.length === 0) return false;
  if (!p.resources || typeof p.resources !== "object") return false;
  return true;
}
var docClient = DynamoDBDocumentClient.from(new DynamoDBClient({}), {
  marshallOptions: { removeUndefinedValues: true }
});
function requireTableName() {
  const name = process.env.DYNAMODB_TABLE;
  if (!name || !name.trim()) {
    throw new HttpError(500, "DYNAMODB_TABLE environment variable is not set on this Lambda.");
  }
  return name.trim();
}
function parseBody(event) {
  if (!event.body) return {};
  const raw = event.isBase64Encoded ? Buffer.from(event.body, "base64").toString("utf8") : event.body;
  return JSON.parse(raw);
}
async function handler(event) {
  const method = event.requestContext?.http?.method || "POST";
  if (method === "OPTIONS") {
    return respond(200, { ok: true });
  }
  let parsedBody;
  try {
    parsedBody = parseBody(event);
  } catch {
    return respond(400, { error: "Invalid JSON request body." });
  }
  const { action, payload } = parsedBody;
  try {
    switch (action) {
      case "generateWinterPlan": {
        if (!isValidFarmProfile(payload)) {
          return respond(400, { error: "Invalid farm profile payload." });
        }
        const plan = generateDeterministicWinterPlan(payload, { engineMode: "aws-lambda" });
        return respond(200, { plan });
      }
      case "createFarmProfile": {
        if (!isValidFarmProfile(payload)) {
          return respond(400, { error: "Invalid farm profile payload." });
        }
        if (typeof payload.id !== "string" || !payload.id.trim()) {
          return respond(400, { error: "Farm profile id is required." });
        }
        const tableName = requireTableName();
        const profile = {
          ...payload,
          updatedAt: (/* @__PURE__ */ new Date()).toISOString()
        };
        await docClient.send(
          new PutCommand({
            TableName: tableName,
            Item: {
              pk: `PROFILE#${profile.id}`,
              sk: "METADATA",
              entityType: "FARM_PROFILE",
              data: profile
            }
          })
        );
        return respond(200, { profile, storage: "dynamodb" });
      }
      case "getFarmProfile": {
        const tableName = requireTableName();
        const profileId = payload && typeof payload === "object" && "profileId" in payload ? String(payload.profileId) : "farmer-profile-local";
        const res = await docClient.send(
          new GetCommand({
            TableName: tableName,
            Key: { pk: `PROFILE#${profileId}`, sk: "METADATA" }
          })
        );
        return respond(200, { profile: res.Item?.data ?? null, storage: "dynamodb" });
      }
      case "saveWinterPlan": {
        if (!payload || typeof payload !== "object") {
          return respond(400, { error: "Invalid saved plan payload." });
        }
        const incoming = payload;
        if (typeof incoming.id !== "string" || !incoming.id || typeof incoming.createdAt !== "string" || !incoming.createdAt) {
          return respond(400, { error: "Saved plan needs a string id and createdAt." });
        }
        const tableName = requireTableName();
        const record = {
          ...incoming,
          storageMode: "aws-dynamodb"
        };
        await docClient.send(
          new PutCommand({
            TableName: tableName,
            Item: {
              pk: "SAVED_PLANS",
              sk: `${record.createdAt}#${record.id}`,
              entityType: "SAVED_PLAN",
              data: record
            }
          })
        );
        return respond(200, { record });
      }
      case "getSavedPlans": {
        const tableName = requireTableName();
        const res = await docClient.send(
          new QueryCommand({
            TableName: tableName,
            KeyConditionExpression: "pk = :pk",
            ExpressionAttributeValues: { ":pk": "SAVED_PLANS" },
            ScanIndexForward: false
          })
        );
        const plans = (res.Items || []).map((item) => item.data);
        return respond(200, { plans });
      }
      case "generateNightBriefing": {
        if (!isValidFarmProfile(payload)) {
          return respond(400, { error: "Invalid farm profile payload." });
        }
        const plan = generateDeterministicWinterPlan(payload, { engineMode: "aws-lambda" });
        const topSteps = plan.prioritySequence.slice(0, 3);
        return respond(200, {
          briefing: {
            generatedAt: (/* @__PURE__ */ new Date()).toISOString(),
            overallRiskLevel: plan.overallRiskLevel,
            topSteps,
            shortages: plan.resourceGaps.filter((g) => g.status === "Shortage")
          }
        });
      }
      default:
        return respond(400, { error: `Unsupported action: ${String(action)}` });
    }
  } catch (err) {
    if (err instanceof HttpError) {
      console.error(`[KhetKavach] ${action} failed: ${err.message}`);
      return respond(err.statusCode, { error: err.message });
    }
    const name = err instanceof Error ? err.name : "UnknownError";
    const message = err instanceof Error ? err.message : String(err);
    console.error(`[KhetKavach] ${action} failed: ${name}: ${message}`);
    return respond(500, {
      error: `Server error while processing ${String(action)}.`,
      detail: `${name}: ${message}`
    });
  }
}
export {
  handler
};
