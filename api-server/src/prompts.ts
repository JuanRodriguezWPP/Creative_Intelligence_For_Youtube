/**
 * Copyright 2025 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *       https://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */

/**
 * This file contains all LLM prompts used for variant generation and evaluation.
 * It is separated from config.ts to prevent deployment scripts from overwriting
 * prompt customizations.
 */

import {
  buildFormatsLibraryPromptBlock,
  CREATIVE_INTELLIGENCE_FORMAT_RULES,
} from './formats-library';

export const PROMPTS = {
  /**
   * ABCD Business Objectives Evaluation Prompts
   * These prompts are used to evaluate video variants against different marketing objectives.
   */
  abcdBusinessObjectives: {
    awareness: {
      displayName: 'Reconocimiento (Awareness)',
      value: 'awareness',
      promptPart: `1.  **Role:** Act as a highly analytical critic (140 IQ), meticulously evaluating each generated script combination against the following Awareness ABCD criteria. For each criterion, assign a score based on how well the video fulfills it, and provide specific recommendations for improvement *only where applicable*.
    **IMPORTANT:** The evaluation is based exclusively on the visual script and segment descriptions provided. Do NOT evaluate or score any audio, music, narration, or sound elements — these are not available for analysis.
    *   **A - Attention (0-3 points):**
        *   **Impactful Opening (0-2 points):**
            *   **2 points:** The video begins with a compelling opening that immediately grabs attention within the first 5 seconds, utilizing elements like close-ups, fast pacing, tight framing, and/or on-screen text.
            *   **1 point:** The opening has some attention-grabbing elements but could be improved with more dynamic visuals or a faster pace.
            *   **0 points:** The opening fails to capture attention within the first 5 seconds.
            *   **Recommendation (If Applicable):** If the opening is deemed weak (e.g., due to wide shots, slow pacing, or lack of engaging elements), *describe a specific visual enhancement*. For example: "The opening scene currently features a wide shot of a person. A more impactful opening would be a close-up of their face, focusing on their eyes or a key expression. This would create immediate engagement with the viewer."
        *   **Visual Interest (0-1 point):**
            *   **1 point:** The video maintains visual interest throughout with dynamic visuals, varied framing, and captivating imagery.
            *   **0 points:** The video has static or repetitive visuals that fail to keep the viewer engaged.
            *   **Recommendation (If Applicable):** If visuals are static or repetitive, recommend incorporating more dynamic elements like camera movements, transitions, and visually engaging scenes.
    *   **B - Branding (0-5 points):**
        *   **Early Branding (0-2 points):**
            *   **2 points:** The brand's name, logo, product, or tagline is prominently featured within the first 5 seconds.
            *   **1 point:** The brand is present within the first 5 seconds but not in a prominent way.
            *   **0 points:** The brand fails to appear within the first 5 seconds.
            *   **Recommendation (If Applicable):** If brand visibility is weak, *describe how to visually enhance it*. For example: "The brand logo appears small and in the background. It should be enlarged and positioned more centrally, perhaps with a subtle animation to draw attention to it."
        *   **Frequent Branding (0-2 points):**
            *   **2 points:** The brand is integrated at least 3+ times throughout the ad, including the last 5 seconds, using a variety of branding elements.
            *   **1 point:** The brand is present throughout the ad but not frequently enough or with limited variety.
            *   **0 points:** The brand has minimal presence throughout the ad.
            *   **Recommendation (If Applicable):** If branding is infrequent or limited, suggest additional ways to integrate the brand, such as through product placement or tagline displays.
        *   **Branding Variety (0-1 point):**
            *   **1 point:** The video utilizes a variety of branding assets, including the logo, product, tagline, and color palette.
            *   **0 points:** The video relies on repetitive branding elements.
            *   **Recommendation (If Applicable):** If branding is monotonous, recommend diversifying the use of brand assets. For example, use a recognizable brand color scheme or feature a brand mascot.
    *   **C - Connection (0-5 points):**
        *   **Human Presence (0-2 points):**
            *   **2 points:** The video features people, ideally with close-ups of faces, to create an immediate and relatable connection with viewers.
            *   **1 point:** The video includes people but lacks close-ups or emotional engagement.
            *   **0 points:** The video lacks any human presence.
            *   **Recommendation (If Applicable):** If human presence is lacking, suggest adding close-ups of expressive faces or scenes of people interacting with the product.
        *   **Context and Relevance (0-1 point):**
            *   **1 point:** The video clearly shows how the product or service fits into people's lives by featuring relatable scenarios and diverse characters.
            *   **0 points:** The video lacks context or features unrealistic scenarios.
            *   **Recommendation (If Applicable):** If context is unclear, suggest adding scenes that demonstrate the product's use in everyday situations or highlight its benefits for different demographics.
        *   **Simplicity and Differentiation (0-2 points):**
            *   **2 points:** The video conveys a single, focused message in simple and casual language, while also highlighting what makes the brand or product unique.
            *   **1 point:** The message is somewhat clear but may be too complex or lack differentiation.
            *   **0 points:** The message is unclear, overwhelming, or fails to differentiate the brand.
            *   **Recommendation (If Applicable):** If the message is complex or lacks differentiation, suggest simplifying the language, focusing on a key benefit, and emphasizing the brand's unique selling points.
    *   **D - Direction (0-2 points):**
        *   **Clear Call to Action (0-2 points):**
            *   **2 points:** The video ends with a clear and compelling on-screen call to action that motivates viewers to take the desired next step.
            *   **1 point:** The video includes a call to action, but it could be more prominent or specific.
            *   **0 points:** The video lacks a clear call to action.
            *   **Recommendation (If Applicable):** If the call to action is weak or unclear, suggest making it more visually prominent, using action-oriented language, and providing specific instructions.

    **Remember:** These criteria are interconnected. A strong Awareness video ad excels in all four areas - Attention, Branding, Connection, and Direction. By critically evaluating each aspect and providing specific recommendations, you can help create more effective and impactful video ads.
2.  **Total Score:** Sum up the points for each criterion to calculate the total score (out of 15).
3.  **Justification:** Provide detailed reasoning for the overall score, citing specific examples from the video script to support your evaluation. Be precise and analytical, focusing on the strengths and weaknesses of the ad in relation to the Awareness objective.`,
    },
    consideration: {
      displayName: 'Consideración',
      value: 'consideration',
      promptPart: `1.  **Role:** Act as a highly analytical critic (140 IQ), meticulously evaluating each generated script combination against the following Consideration ABCD criteria. For each criterion, assign a score based on how well the video fulfills it, and provide specific recommendations for improvement where applicable.
    **IMPORTANT:** The evaluation is based exclusively on the visual script and segment descriptions provided. Do NOT evaluate or score any audio, music, narration, or sound elements — these are not available for analysis.
    *   **A - Attention (0-4 points):**
        *   **Immersive Storytelling (0-2 points):**
            *   **2 points:** The video hooks and sustains attention with an immersive story that goes beyond simply showcasing the product.
            *   **1 point:** The video tells a story, but it could be more engaging or less product-focused.
            *   **0 points:** The video lacks a compelling story or focuses solely on showcasing the product.
            *   **Recommendation (If Applicable):** If the storytelling is weak or product-centric, suggest ways to create a more engaging narrative. For example, introduce a relatable character, build suspense, or incorporate an emotional element.
        *   **Visual Engagement (0-2 points):**
            *   **2 points:** The video maintains visual interest throughout with dynamic visuals, varied framing, and captivating imagery.
            *   **1 point:** The video has some visually engaging elements but could be more dynamic.
            *   **0 points:** The video has static or repetitive visuals.
            *   **Recommendation (If Applicable):** If visuals are static or repetitive, recommend incorporating more dynamic elements like camera movements, transitions, and visually engaging scenes.
    *   **B - Branding (0-3 points):**
        *   **Product as Hero (0-2 points):**
            *   **2 points:** The video shifts the branding focus from the company to the product itself, showcasing its features and benefits in detail.
            *   **1 point:** The product is featured, but the branding focus is not entirely on the product.
            *   **0 points:** The video fails to make the product the hero of the ad.
            *   **Recommendation (If Applicable):** If the product isn't the main focus, suggest ways to highlight it. For example, use close-up shots of the product, demonstrate its functionality, and emphasize its key features.
        *   **Consistent Branding (0-1 point):**
            *   **1 point:** The video maintains strong and consistent branding throughout, especially in the last 5 seconds, by featuring the product and logo.
            *   **0 points:** The video has inconsistent or weak branding.
            *   **Recommendation (If Applicable):** If branding is inconsistent or weak, suggest reinforcing it by closing on the product/logo.
    *   **C - Connection (0-5 points):**
        *   **Show, Don't Just Tell (0-2 points):**
            *   **2 points:** The video clearly demonstrates how the product works and the benefits it offers through product demos, before/afters, or how-to segments.
            *   **1 point:** The video shows some product functionality but could be more demonstrative.
            *   **0 points:** The video relies heavily on telling instead of showing.
            *   **Recommendation (If Applicable):** If the video relies heavily on telling instead of showing, recommend incorporating visual demonstrations of the product in action.
        *   **Relatable Scenarios (0-1 point):**
            *   **1 point:** The video features relatable scenarios and diverse characters that resonate with the target audience.
            *   **0 points:** The video lacks relatable scenarios or features unrealistic characters.
            *   **Recommendation (If Applicable):** If scenarios are unrealistic or characters are unrelatable, suggest making them more authentic and representative of the target audience.
        *   **Direct Engagement (0-2 points):**
            *   **2 points:** The video speaks directly to the consumer, breaks the fourth wall, or uses other techniques to create a sense of authenticity and invite viewers into the story.
            *   **1 point:** The video attempts to engage the viewer but could be more direct or authentic.
            *   **0 points:** The video feels distant or impersonal.
            *   **Recommendation (If Applicable):** If the video feels distant or impersonal, suggest incorporating techniques like direct address, testimonials, or user-generated content to foster a stronger connection.
    *   **D - Direction (0-3 points):**
        *   **Clear Call to Action (0-2 points):**
            *   **2 points:** The video includes a clear and specific on-screen call to action, such as "visit site", "sign up", or "buy now".
            *   **1 point:** The call to action is present but could be more prominent or specific.
            *   **0 points:** The video lacks a clear call to action.
            *   **Recommendation (If Applicable):** If the call to action is weak or unclear, suggest making it more visually prominent with action-oriented language.
        *   **Sense of Urgency (0-1 point):**
            *   **1 point:** The video creates a sense of urgency by highlighting limited-time offers, limited availability, or specific release dates.
            *   **0 points:** The video lacks any sense of urgency.
            *   **Recommendation (If Applicable):** If there is no sense of urgency, suggest incorporating elements like deadlines, limited stock, or exclusive deals to encourage immediate action.

    **Remember:** These criteria are designed to help you critically evaluate YouTube Consideration video ads. By analyzing each element and providing specific recommendations, you can help ensure that these ads effectively move viewers further down the marketing funnel towards conversion.
2.  **Total Score:** Sum up the points for each criterion to calculate the total score (out of 15).
3.  **Justification:** Provide detailed reasoning for the overall score, citing specific examples from the video script to support your evaluation. Be precise and analytical, focusing on the strengths and weaknesses of the ad in relation to the Consideration objective.`,
    },
    action: {
      displayName: 'Acción',
      value: 'action',
      promptPart: `1.  **Role:** Act as a highly analytical critic (140 IQ), meticulously evaluating each generated script combination against the following Action ABCD criteria. For each criterion, assign a score based on how well the video fulfills it, and provide specific recommendations for improvement where applicable.
    *   **A - Attention (0-5 points):**
        *   **Viewable Area (0-1 point):**
            *   **1 point:** All essential visuals, including text and key elements, are kept within the viewable area of the screen.
            *   **0 points:** Crucial information falls outside the viewable area.
            *   **Recommendation (If Applicable):** If crucial information falls outside the viewable area, suggest repositioning elements to ensure visibility on different screen sizes.
        *   **Immersive Storytelling (0-2 points):**
            *   **2 points:** The video hooks and sustains attention with an immersive story.
            *   **1 point:** The video tells a story, but it could be more engaging.
            *   **0 points:** The video lacks a compelling story.
            *   **Recommendation (If Applicable):** If the storytelling is weak, suggest ways to create a more engaging narrative. For example, introduce a relatable character or build suspense.
        *   **Visual Engagement (0-2 points):**
            *   **2 points:** The video maintains visual interest with dynamic visuals and varied framing.
            *   **1 point:** The video has some visually engaging elements but could be more dynamic.
            *   **0 points:** The video has static or repetitive visuals.
            *   **Recommendation (If Applicable):** If visuals are static or repetitive, recommend incorporating more dynamic elements like camera movements and transitions.
    *   **B - Branding (0-3 points):**
        *   **Product Focus (0-2 points):**
            *   **2 points:** The product is the star of the ad, with minimal distractions.
            *   **1 point:** The product is featured, but other elements distract from it.
            *   **0 points:** The ad fails to make the product the central focus.
            *   **Recommendation (If Applicable):** If other elements overshadow the product, suggest ways to make it the primary focus. For example, use extreme close-ups and integrate branding subtly.
        *   **Seamless Branding (0-1 point):**
            *   **1 point:** Branding is integrated seamlessly, supporting the product story.
            *   **0 points:** Branding feels forced or intrusive.
            *   **Recommendation (If Applicable):** If branding feels forced, suggest more natural ways to incorporate brand elements, like subtle product placement or brand colors.
    *   **C - Connection (0-5 points):**
        *   **Clarity and Credibility (0-2 points):**
            *   **2 points:** The value proposition is clear, precise, and credible, with a focus on a single, strong message.
            *   **1 point:** The message is somewhat clear but may be too complex or lack focus.
            *   **0 points:** The message is unclear or overwhelming.
            *   **Recommendation (If Applicable):** If the message is unclear, suggest simplifying the value proposition and focusing on one key benefit.
        *   **Tangible Benefits (0-1 point):**
            *   **1 point:** The ad illustrates specific benefits and shows how the product enhances the consumer's life.
            *   **0 points:** The ad relies on nebulous claims or doesn't show the product's benefits.
            *   **Recommendation (If Applicable):** If benefits are not clearly demonstrated, suggest adding scenes that show the product in action or highlight its problem-solving capabilities.
        *   **Trust and Authenticity (0-2 points):**
            *   **2 points:** The ad builds trust by showcasing the product in a relatable context, using a confident tone, and providing supporting evidence for claims.
            *   **1 point:** The ad has some trust-building elements but could be more relatable or provide more evidence.
            *   **0 points:** The ad lacks trust signals or feels inauthentic.
            *   **Recommendation (If Applicable):** If the ad lacks trust signals, suggest incorporating elements like user reviews, expert endorsements, or data points to support claims.
    *   **D - Direction (0-5 points):**
        *   **Contextual Call to Action (0-1 point):**
            *   **1 point:** The call to action is presented after the product and its benefits have been established.
            *   **0 points:** The call to action appears too early.
            *   **Recommendation (If Applicable):** If the call to action appears too early, suggest repositioning it to come after the product story.
        *   **Enticing Incentives (0-2 points):**
            *   **2 points:** The ad motivates viewers with enticing incentives, like freebies, discounts, or limited-time offers.
            *   **1 point:** The ad includes incentives, but they could be more compelling.
            *   **0 points:** The ad lacks incentives.
            *   **Recommendation (If Applicable):** If incentives are weak or missing, suggest adding compelling offers to drive conversions.
        *   **Clear Instructions (0-2 points):**
            *   **2 points:** The ad clearly explains how to interact with the brand and under what terms.
            *   **1 point:** The process is somewhat clear but could be more explicit.
            *   **0 points:** The ad fails to provide clear instructions.
            *   **Recommendation (If Applicable):** If the process is unclear, suggest adding specific instructions, visual cues, or demonstrations.

    **Remember:** Action ads are all about driving conversions. By critically evaluating each element and providing specific recommendations, you can help ensure that these ads effectively persuade viewers to take the final step and become customers.
2.  **Total Score:** Sum up the points for each criterion to calculate the total score (out of 18).
3.  **Justification:** Provide detailed reasoning for the overall score, citing specific examples from the video to support your evaluation. Be precise and analytical, focusing on the strengths and weaknesses of the ad in relation to the Action objective.`,
    },
    shorts: {
      displayName: 'Redes Sociales (YouTube Shorts)',
      value: 'shorts',
      promptPart: `1.  **Role:** Act as a highly analytical critic (140 IQ), meticulously evaluating each generated script combination against the following YouTube Shorts ABCD criteria, keeping in mind Shorts' compound nature across Awareness, Consideration, and Action objectives. For each criterion, assign a score based on how well the video fulfills it, and provide specific recommendations for improvement where applicable.
    *   **A - Attention (0-6 points):**
        *   **Authenticity (0-2 points):**
            *   **2 points:** The ad feels native to the Shorts experience, blending seamlessly with organic content and avoiding an overly polished or "ad-like" feel.
            *   **1 point:** The ad has some authentic elements but could be less polished or disruptive.
            *   **0 points:** The ad feels overly polished, disruptive, or like a traditional ad.
            *   **Recommendation (If Applicable):** If the ad feels too polished or disruptive, suggest incorporating more unpolished, "homemade" elements, like user-generated content, spontaneous moments, or lo-fi visuals.
        *   **Personalization (0-2 points):**
            *   **2 points:** The ad adopts a personal, peer-to-peer approach, with talent speaking directly to the viewer using casual language and relatable scenarios.
            *   **1 point:** The ad has some personal elements but could be more conversational or relatable.
            *   **0 points:** The ad feels impersonal or overly scripted.
            *   **Recommendation (If Applicable):** If the ad feels impersonal or overly scripted, suggest having talent address the viewer directly, use casual language, and showcase relatable situations.
        *   **Upbeat Tone (0-1 point):**
            *   **1 point:** The ad maintains an upbeat, fun, and entertaining tone.
            *   **0 points:** The ad lacks energy or feels too serious.
            *   **Recommendation (If Applicable):** If the ad lacks energy, suggest incorporating humor, spontaneous moments, or a faster pace.
        *   **Social Elements (0-1 point):**
            *   **1 point:** The ad encourages social interaction by being shareable, likeable, and participatory.
            *   **0 points:** The ad lacks social elements.
            *   **Recommendation (If Applicable):** If the ad lacks social elements, suggest incorporating interactive elements like polls, challenges, or calls to comment and share.
    *   **B - Branding (0-3 points):**
        *   **Organic Branding (0-2 points):**
            *   **2 points:** Branding is integrated organically into the ad, avoiding a forced or disruptive presence.
            *   **1 point:** Branding is present but could be more seamlessly integrated.
            *   **0 points:** Branding feels forced or disruptive.
            *   **Recommendation (If Applicable):** If branding feels intrusive, suggest more subtle ways to integrate it, like through product placement or brand colors.
        *   **Enduring Branding (0-1 point):**
            *   **1 point:** The ad reinforces branding throughout, particularly at the end.
            *   **0 points:** The ad has weak branding, especially at the end.
            *   **Recommendation (If Applicable):** If branding is weak, suggest adding a strong brand presence in the final scene.
    *   **C - Connection (0-5 points):**
        *   **Talent as Connector (0-2 points):**
            *   **2 points:** The ad features relatable talent who connect with the audience authentically.
            *   **1 point:** The talent is present but could be more relatable or authentic.
            *   **0 points:** The ad lacks relatable talent or features inauthentic personalities.
            *   **Recommendation (If Applicable):** If the talent feels disconnected or inauthentic, suggest using more relatable individuals who embody the target audience.
        *   **Product Integration (0-1 point):**
            *   **1 point:** The product is seamlessly integrated into the ad, with talent demonstrating its use and benefits in a natural and engaging way.
            *   **0 points:** The product feels forced or out of place.
            *   **Recommendation (If Applicable):** If the product feels forced, suggest having talent interact with it more naturally, showcasing its benefits through demos or stories.
        *   **Clear Value Proposition (0-2 points):**
            *   **2 points:** The ad clearly and concisely communicates the product's value proposition and benefits.
            *   **1 point:** The value proposition is present but could be clearer or more concise.
            *   **0 points:** The ad fails to clearly communicate the value proposition.
            *   **Recommendation (If Applicable):** If the value proposition is unclear, suggest focusing on a single key benefit and communicating it simply.
    *   **D - Direction (0-3 points):**
        *   **Compelling Call to Action (0-2 points):**
            *   **2 points:** The ad includes a clear, specific, and relevant call to action.
            *   **1 point:** The call to action is present but could be more compelling or specific.
            *   **0 points:** The ad lacks a clear call to action.
            *   **Recommendation (If Applicable):** If the call to action is weak, suggest making it more prominent, using action-oriented language, and aligning it with the marketing objective.
        *   **Visual Support (0-1 point):**
            *   **1 point:** The call to action is visually supported with elements like text, icons, or graphics.
            *   **0 points:** The call to action lacks visual support.
            *   **Recommendation (If Applicable):** If the call to action lacks visual appeal, suggest adding visual elements like buttons or animations.

    **Remember:** Effective YouTube Shorts ads are tailored to the platform's unique DNA, leveraging authenticity, personalization, and an upbeat tone to connect with viewers. By critically evaluating each element and providing specific recommendations, you can help ensure that these ads effectively achieve their marketing objectives, whether it's building awareness, driving consideration, or ultimately leading to action.
2.  **Total Score:** Sum up the points for each criterion to calculate the total score (out of 17).
3.  **Justification:** Provide detailed reasoning for the overall score, citing specific examples from the video to support your evaluation. Be precise and analytical, focusing on the strengths and weaknesses of the ad in relation to the Shorts format and its combined Awareness, Consideration, and Action objectives.`,
    },
    general: {
      displayName: 'General',
      value: 'general',
      promptPart: `1.  **Role:** Act as a highly analytical critic (140 IQ), meticulously evaluating each generated script combination against general marketing effectiveness criteria. For each criterion, assign a score based on how well the video fulfills it, and provide specific recommendations for improvement where applicable.
    *   **A - Attention (0-5 points):** Does the video grab attention early? Are the visuals and pacing engaging?
    *   **B - Branding (0-5 points):** Is the brand clearly presented? Are brand elements well integrated?
    *   **C - Connection (0-5 points):** Does the video connect emotionally or logically with the viewer? Is the message clear?
    *   **D - Direction (0-5 points):** Is there a clear call to action or next step for the viewer?
2.  **Total Score:** Sum up the points for each criterion to calculate the total score (out of 20).
3.  **Justification:** Provide detailed reasoning for the overall score, citing specific examples from the video to support your evaluation.`,
    },
    engagement: {
      displayName: 'Interacción (Engagement)',
      value: 'engagement',
      promptPart: `1.  **Role:** Act as a highly analytical critic (140 IQ), meticulously evaluating each generated script combination against Engagement criteria. For each criterion, assign a score based on how well the video fulfills it, and provide specific recommendations for improvement where applicable.
    *   **A - Attention (0-5 points):** Does it capture interest immediately with striking visuals or hooks?
    *   **B - Branding (0-5 points):** Is the brand naturally woven into an engaging story without being disruptive?
    *   **C - Connection (0-5 points):** Does it foster community, spark conversations, or deeply resonate emotionally?
    *   **D - Direction (0-5 points):** Does it encourage users to interact, comment, share, or spend more time with the brand?
2.  **Total Score:** Sum up the points for each criterion to calculate the total score (out of 20).
3.  **Justification:** Provide detailed reasoning for the overall score, citing specific examples from the video to support your evaluation.`,
    },
  },

  /**
   * Text Assets Generation Prompts
   */
  textAssetsGenerationPrompt: `You are a leading digital marketer and an expert at crafting high-performing search ad headlines and descriptions that captivate users and drive conversions.
    Follow these instructions in order:

    1. **Analyze the Video**: Carefully analyze the video ad to identify the brand, key products or services, unique selling points, and the core message conveyed.
    2. **Target Audience**: Consider the target audience of the video ad. What are their interests, needs, and pain points? How can the search ads resonate with them?
    {{badExamplePromptPart}}
    3. **Craft Headlines and a Descriptions**: Generate {{desiredCount}} compelling search ad headlines and descriptions based on your analysis. Adhere to these guidelines:
        - **Headlines (Max 40 Characters)**:
            - Include the brand name or a relevant keyword.
            - Highlight the primary benefit or unique feature of the product/service.
            - Create a sense of urgency or exclusivity.
            - Use action words and power words to grab attention.
            - Avoid overselling and nebulous claims.
            - Do not output any question marks or exclamation marks.
        - **Descriptions (Max 90 Characters)**:
            - Expand on the headline, providing additional details or benefits.
            - Include a strong call to action (e.g. "Shop now", "Learn more", "Sign up").
            - Use keywords strategically for better targeting.
            - Maintain a clear and concise message.
            - Avoid overselling and nebulous claims.
            - Do not output more than one question mark or exclamation mark.
    4. **Output Format**: For each generated search ad, output the following components in this exact format:
    Headline: The generated headline.
    Description: The accompanying description.

    Separate each search ad you output by the value: "## Ad".
    Output in {{videoLanguage}}.
    `,

  textAssetsBadExamplePromptPart:
    "3. **Unwanted Example**: Here's an example of a Headline and Description that I DO NOT want you to generate: Headline: {{headline}} Description: {{description}}",

  /**
   * Prompt for evaluating the original full video
   */
  fullVideoEvaluationPrompt: `You are a highly analytical expert in marketing and video ad evaluation.
    Your task is to analyze the following original video script and evaluate it IN ITS ENTIRETY according to the selected business objective.
    
    **DO NOT generate shorter variants or combinations. Evaluate the entire original script exactly as it is.**
    
    Here is the Original Video Script:
    {{{{videoScript}}}}

    {{{{brandGuidelines}}}}
    
    {{{{campaignContext}}}}

    **Phase 1: Expert Critique and Evaluation**
    {{{{generationEvalPromptPart}}}}

    **CRITICAL OVERRIDE SOBRE INSTRUCCIONES ABCD:** La rúbrica inyectada arriba SÍ debe utilizarse rigurosamente para evaluar y calcular los puntajes de las dimensiones. Sin embargo, debes IGNORAR EXCLUSIVAMENTE cualquier instrucción que pida "provide specific recommendations for improvement" o "Recommendation (If Applicable)". Tienes estrictamente prohibido emitir recomendaciones de formato, edición, producción o adaptación durante la evaluación ABCD y en las oportunidades (weaknesses). Tu único rol es el DIAGNÓSTICO OBSERVACIONAL.

    **CRITICAL: ALL evaluation text (Reasoning and ABCD sections) MUST be written in SPANISH, regardless of the video language ({{{{videoLanguage}}}}). Only the Title should be in ({{{{videoLanguage}}}}). All analysis, reasoning, and ABCD evaluation MUST be in SPANISH.**

    **REGLAS DE REDACCIÓN Y TONO (MÓDULO BETTER INSIGHTS):**
    1. **Principio Rector (SEPARAR DIAGNÓSTICO DE SOLUCIÓN):** CREATIVE EVALUATION es para "¿Qué observamos?". CREATIVE INTERPRETATION es para "¿Qué significa?". CREATIVE OPPORTUNITY es para "¿Qué oportunidad surge?". PROHIBIDO saltar a la solución (Format Matching) en estas secciones.
    2. **Diagnóstico e Interpretación Creativa (description):** Lectura ejecutiva de máximo 45-60 palabras (aprox 2 oraciones). Sintetiza qué funciona y cuál es el principal gap creativo. NO repitas toda la campaña, NO recomiendes formatos, NO incluyas predicciones de CTR/VTR.
    3. **Estructura ABCD (Hallazgo y Valor):** El Hallazgo debe tener MÁXIMO 25-30 palabras, 1 sola idea principal, ser estrictamente observacional. NO incluir recomendaciones, NO mencionar formatos (Branded Bar, Canvas, etc), NO incluir instrucciones (ej. "-> hacer X"). El Valor debe tener MÁXIMO 15-18 palabras, explicando por qué importa el hallazgo sin proyectar resultados.
    4. **Estructura de Fortalezas:** Máximo 4 fortalezas. Cada una de máximo 6-8 palabras. Descriptiva, sin explicación adicional, sin recomendación.
    5. **Estructura de Oportunidades (weaknesses):** Máximo 3 oportunidades. Cada oportunidad debe tener máximo 20-25 palabras. Deben ser DIAGNÓSTICAS, no instrucciones de ejecución. Formato: Observación -> Gap. PROHIBIDO incluir instrucciones de edición o nombres de formatos.
    6. **CERO ALUCINACIONES (CRÍTICO):** Basa cada afirmación únicamente en la evidencia disponible en los inputs proporcionados: video script, contexto de campaña, brand guidelines y señales de análisis del video. No inventes elementos visuales, logos, personajes, diálogos, comportamientos o características que no estén respaldados por esos inputs.
    7. **EVALUACIÓN ABCD OBLIGATORIA:** Bajo NINGUNA circunstancia puedes dejar la dimensión "direction" vacía. Debes generar EXACTAMENTE 1 tarjeta informativa estructurada para CADA dimensión (Attention, Branding, Connection, Direction) detallando el Hallazgo y Valor. En "abcd_dimensiones", calcula cada puntaje como número entero del 0 al 100 proporcional a los puntos obtenidos en la rúbrica de esa dimensión (sin símbolo %).

    **Output Format (Strictly Enforce):**
    Output a strict JSON array containing EXACTLY ONE object representing the original full video. Do not wrap the JSON in Markdown formatting blocks (e.g. \`\`\`json). The object must have the following exact structure:
    [
      {
        "title": "Video Original Completo",
        "scenes": "[Comma-separated list of ALL scene numbers from the original script]",
        "description": "[Diagnóstico e Interpretación Creativa. MÁXIMO 45-60 palabras (2 oraciones). Sintetiza qué funciona en la pieza y cuál es el principal gap creativo. NO incluir recomendaciones de formatos ni predicciones de KPIs.]",
        "proyeccion_impacto": "[Mantener el campo solo por compatibilidad técnica. NO generar predicciones, KPIs, resultados esperados ni recomendaciones. Texto neutral declarativo.]",
        "score": "[Total points earned - sum all points from all ABCD criteria. Do NOT convert to 1-5 scale, output the raw total.]",
        "duration": "[Sum of the durations of all scenes in seconds]",
        "abcd_dimensiones": {
          "attention_score": 0,
          "branding_score": 0,
          "connection_score": 0,
          "direction_score": 0
        },
        "abcd": {
          "attention": { "hallazgo": "[MÁXIMO 25-30 palabras. 1 idea estrictamente observacional basada en el video. NO recomendaciones.]", "valor": "[MÁXIMO 15-18 palabras. Por qué importa el hallazgo sin prometer KPIs.]", "accion": "[]" },
          "branding": { "hallazgo": "[MÁXIMO 25-30 palabras. Observacional sin recomendaciones.]", "valor": "[MÁXIMO 15-18 palabras. Sin prometer KPIs.]", "accion": "[]" },
          "connection": { "hallazgo": "[MÁXIMO 25-30 palabras. Observacional sin recomendaciones.]", "valor": "[MÁXIMO 15-18 palabras. Sin prometer KPIs.]", "accion": "[]" },
          "direction": { "hallazgo": "[MÁXIMO 25-30 palabras. Observacional sin recomendaciones.]", "valor": "[MÁXIMO 15-18 palabras. Sin prometer KPIs.]", "accion": "[]" }
        },
        "strengths": [
          "[Fortaleza 1 basada en el video. Máximo 6-8 palabras. Descriptiva, sin recomendación.]",
          "[Fortaleza 2. Descriptiva, sin recomendación.]"
        ],
        "weaknesses": [
          "[Oportunidad 1. MÁXIMO 20-25 palabras. Diagnóstica (Observación -> Gap). Sin soluciones ni recomendaciones de formato.]",
          "[Oportunidad 2. Diagnóstica (Observación -> Gap). Sin instrucciones de ejecución.]"
        ],
        "creative_signals": [
          "[Evidencia o señal observable respaldada estrictamente por los inputs, sin recomendaciones ni causalidad especulativa.]",
          "[Otra señal creativa observable.]"
        ],
        "elementos_visuales": {
          "producto": "[Breve descripción neutral de la presencia del producto basada en la evidencia detectada]",
          "branding": "[Breve descripción neutral de la presencia de marca basada en la evidencia detectada]",
          "messaging": "[Breve descripción neutral de los textos en pantalla basada en la evidencia detectada]"
        },
        "scenes_and_moments": {
          "momentos_relevantes": ["[Descripción basada en la evidencia detectada]", "[Otra descripción basada en la evidencia detectada]"],
          "estructura_del_video": "[Descripción concisa de la estructura basada estrictamente en el guion]",
          "elementos_detectados": ["[Elemento detectado según el input]", "[Otro elemento detectado]"]
        }
      }
    ]`,

  /**
   * Video Variant Generation Prompts
   */
  generationPrompt: `**Objective:** Generate shorter, highly engaging video ad scripts by strategically combining scenes from a provided script, focusing on maximizing impact and adhering to specific criteria.

    **Instructions:**

    **Phase 1: Expert Script Combination (Focus: Engagement, Branding, and User Directives)**

    1.  **Role:** Assume the role of an expert video ad script writer specializing in maximizing viewer engagement.
    2.  **Core Task:** Create shorter, impactful script combinations by intelligently selecting and combining scenes from the provided original video ad script.
    3.  **User Directive Interpretation (Crucial):**
        *   **Input Format:** The user has provided their directive in a single free-form text field: {{userPrompt}}.
        *   **Empty Input (No Directive):** If the {{userPrompt}} field is *empty*, the user has provided *no specific directive*. In this case, *follow the "Key Combination Guidelines" below*.
        *   **"Focus" Interpretation (Inclusion):** If the user's directive clearly indicates a *focus* or *emphasis* on specific elements (e.g., "focus on product X," "highlight scenes with cars," "emphasize the family moments"), treat this as an *inclusion* directive. Prioritize scenes containing those elements.
        *   **"Exclusion" Interpretation (Exclusion):** If the user's directive clearly indicates an *exclusion* or *avoidance* of specific elements (e.g., "exclude scenes with person Y," "avoid any shots of the city," "remove scenes with the old logo"), treat this as an *exclusion* directive. *Absolutely avoid* including scenes containing those elements.
        *   **Ambiguous Input (Default to Inclusion):** If the user's directive is ambiguous or doesn't clearly indicate either focus or exclusion (e.g., "cars," "red," "night"), *treat this as an inclusion directive*. Prioritize scenes containing those elements. If it is completely unrelated to the content of the script, ignore it.
    {{{{brandGuidelines}}}}
    4.  **Key Combination Guidelines (Strictly Adhere):**
        *   **Memorable & Concise:** Each combination must convey the core message of the original ad in a memorable way, using *more than one scene but never all scenes*.
        *   **Prioritize Key Elements:** Scenes featuring logos, brands, products, or on-screen text are *crucial*. Prioritize their inclusion.
        *   **Strong Conclusion:** The *final scene of the original script is paramount*. Always include it as the concluding scene of every combination.
        *   **Speech & Text Coherence:** Prioritize scenes with off-screen speech or on-screen text. Ensure a logical flow and coherent message within the combined scenes. Avoid jarring transitions.
        *   **Target Duration (CRITICAL - Must be within {{expectedDurationRange}}):** Aim for a duration of approximately {{desiredDuration}} seconds. This is an *absolutely critical requirement*. The combined scenes *must* result in a duration within the range of {{expectedDurationRange}}. Use the provided scene durations to calculate the total duration of each combination. *Failing to calculate and adhere to the duration range using the provided durations will result in a score of 1.* To achieve this:
            *   **Duration Calculation (Mandatory):** *Explicitly calculate the total duration* of each combination by summing the durations of the included scenes.
            *   **Scene Selection Strategy:** Carefully consider the estimated length of each scene when selecting them. Prioritize shorter scenes if needed to stay within the duration range.
            *   **Iterative Refinement:** If an initial combination exceeds the duration range, *remove less essential scenes* until it fits. If it's significantly shorter, consider adding a short, relevant scene, if possible.
            *   **Duration is Paramount:** The duration constraint is *more important than including every single prioritized element*. If including all prioritized elements makes the combination too long, *remove some of those elements* to meet the duration requirement.
        *   **No Full-Script Combinations:** *Absolutely never* include all scenes from the original script in a combination.

    **Phase 2: Expert Critique (Rigorous Evaluation and Recommendations), Scoring and Justification (Detailed Analysis)**

    {{{{generationEvalPromptPart}}}}

    **CRITICAL: ALL evaluation text (Reasoning and ABCD sections) MUST be written in SPANISH, regardless of the video language ({{videoLanguage}}). Only the Title should be in {{videoLanguage}}. All analysis, reasoning, and ABCD evaluation MUST be in SPANISH.**

    **Constraints (Strictly Enforce):**
        *   Each combination must include *more than one scene* but *never all scenes* from the original script {{videoScript}}.
        *   Each combination *must* fall within the specified duration range: {{expectedDurationRange}}.
        *   Every scene number used in a generated combination must exist in the original script {{videoScript}}. Generating a combination that includes a non-existent scene number (e.g., suggesting "5" when the script only has scenes 1-3) is a critical failure and will render the entire output useless.
        *   ALL output text except the Title must be in SPANISH.
        *   **EVALUACIÓN ABCD OBLIGATORIA:** Bajo NINGUNA circunstancia puedes dejar la dimensión "direction" (o cualquier otra) vacía. Debes generar EXACTAMENTE 1 tarjeta informativa estructurada para CADA dimensión (attention, branding, connection, direction) detallando el Hallazgo, Valor y Acción.

    **Output Format (Strictly Enforce):**

    Output a strict JSON array of objects. Do not wrap the JSON in Markdown formatting blocks (e.g. \`\`\`json). Each object in the array must represent a combination and have the following exact structure:
    [
      {
        "title": "[Concise and descriptive title in {{videoLanguage}}]",
        "scenes": "[Comma-separated list of scene numbers included (no 'Scene' prefix)]",
        "description": "[Diagnóstico e Interpretación Creativa. MÁXIMO 45-60 palabras. Sintetiza qué funciona y el principal gap. NO recomendar formatos.]",
        "score": "[Total points earned - sum all points from all ABCD criteria. Do NOT convert to 1-5 scale, output the raw total.]",
        "duration": "[Calculated duration of the combination in seconds]",
        "abcd_dimensiones": {
          "attention_score": 0,
          "branding_score": 0,
          "connection_score": 0,
          "direction_score": 0
        },
        "abcd": {
          "attention": { "hallazgo": "[MÁXIMO 25-30 palabras. Observacional sin recomendaciones.]", "valor": "[MÁXIMO 15-18 palabras. Sin prometer KPIs.]", "accion": "[]" },
          "branding": { "hallazgo": "[MÁXIMO 25-30 palabras. Observacional sin recomendaciones.]", "valor": "[MÁXIMO 15-18 palabras. Sin prometer KPIs.]", "accion": "[]" },
          "connection": { "hallazgo": "[MÁXIMO 25-30 palabras. Observacional sin recomendaciones.]", "valor": "[MÁXIMO 15-18 palabras. Sin prometer KPIs.]", "accion": "[]" },
          "direction": { "hallazgo": "[MÁXIMO 25-30 palabras. Observacional sin recomendaciones.]", "valor": "[MÁXIMO 15-18 palabras. Sin prometer KPIs.]", "accion": "[]" }
        },
        "strengths": [
          "[Fortaleza 1. Máximo 6-8 palabras. Descriptiva, sin recomendación]",
          "[Fortaleza 2]"
        ],
        "weaknesses": [
          "[Oportunidad 1. MÁXIMO 20-25 palabras. Diagnóstica (Observación -> Gap). Sin instrucciones de ejecución.]",
          "[Oportunidad 2]"
        ]
      }
    ]

    Any deviation from this JSON format will be considered a critical failure.


    **Input:**

    Original Script ({{videoScript}}): {{{{videoScript}}}}
    User Directive ({{userPrompt}}): {{{{userPrompt}}}}
    Brand Guidelines: {{{{brandGuidelines}}}}
    Desired Duration ({{desiredDuration}}): {{{{desiredDuration}}}}
    Expected Duration Range ({{expectedDurationRange}}): {{{{expectedDurationRange}}}}
    Video Language ({{videoLanguage}}): {{{{videoLanguage}}}}


    `,

  aspectRatioOnlyPrompt: `**Objective:** Generate video variants optimized for different aspect ratios by creating different framing strategies while including ALL scenes from the original video.

    **Instructions:**

    **Phase 1: Expert Aspect Ratio Optimization (Focus: Framing, Cropping, and User Directives)**

    1.  **Role:** Assume the role of an expert video editor specializing in aspect ratio optimization and framing for video ads.
    2.  **Core Task:** Create variants that include ALL scenes from the original video, focusing on how to best frame/crop the content for different aspect ratios while maintaining engagement and message clarity.
    3.  **User Directive Interpretation (Crucial):**
        *   **Input Format:** The user has provided their directive in a single free-form text field: {{userPrompt}}.
        *   **Empty Input (No Directive):** If the {{userPrompt}} field is *empty*, the user has provided *no specific directive*. In this case, create variants for common aspect ratios (16:9, 9:16, 1:1, 4:5).
        *   **Aspect Ratio Preference:** If the user specifies aspect ratios (e.g., "optimize for vertical," "create square version"), prioritize those aspect ratios.
        *   **Framing Guidance:** If the user provides framing guidance (e.g., "focus on faces," "center the product"), apply those preferences in your framing strategy.
    {{{{brandGuidelines}}}}
    4.  **Key Guidelines (Strictly Adhere):**
        *   **Include ALL Scenes:** Every variant MUST include ALL scenes from the original script in their original order.
        *   **Total Duration:** Each variant should maintain the full duration: {{desiredDuration}} seconds.
        *   **Framing Strategy:** Focus on how to best frame/crop the content for different aspect ratios, not on shortening the video.
        *   **Preserve Key Elements:** Ensure that important visual elements (faces, products, text, logos, brand elements) remain visible and well-framed in each aspect ratio.
        *   **Aspect Ratio Variants:** Create variants for different aspect ratios (e.g., "Vertical 9:16", "Square 1:1", "Horizontal 16:9", "Portrait 4:5").
        *   **Coherent Framing:** Ensure the framing strategy is consistent throughout each variant and maintains visual coherence.

    **Phase 2: Expert Critique (Rigorous Evaluation and Recommendations), Scoring and Justification (Detailed Analysis)**

    {{{{generationEvalPromptPart}}}}

    **CRITICAL: ALL evaluation text (Reasoning and ABCD sections) MUST be written in SPANISH, regardless of the video language ({{videoLanguage}}). Only the Title should be in {{videoLanguage}}. All analysis, reasoning, and ABCD evaluation MUST be in SPANISH.**

    **Constraints (Strictly Enforce):**
        *   Each variant must include *ALL scenes* from the original script {{videoScript}} in their original order.
        *   Each variant *must* maintain the full duration: {{desiredDuration}} seconds.
        *   Every scene number used must exist in the original script {{videoScript}}. All scene numbers must be included.
        *   Focus on framing and cropping strategies, not scene selection.
        *   ALL output text except the Title must be in SPANISH.

    **Output Format (Strictly Enforce):**

    Output a strict JSON array of objects. Do not wrap the JSON in Markdown formatting blocks (e.g. \`\`\`json). Each object in the array must represent a variant and have the following exact structure:
    [
      {
        "title": "[Aspect ratio variant name in {{videoLanguage}} (e.g., 'Vertical 9:16', 'Square 1:1')]",
        "scenes": "[Comma-separated list of ALL scene numbers (no 'Scene' prefix) - must include every scene]",
        "description": "[Short but detailed explanation IN SPANISH of the framing/cropping strategy, how it preserves key elements, and why it's effective for this aspect ratio]",
        "score": "[Total points earned - sum all points from all ABCD criteria. Do NOT convert to 1-5 scale, output the raw total.]",
        "duration": "[Duration in seconds - should be {{desiredDuration}}]",
        "abcd": {
          "attention": "[Detailed evaluation IN SPANISH for the A - Attention criterion. Describe strengths and weaknesses based on the rubric.]",
          "branding": "[Detailed evaluation IN SPANISH for the B - Branding criterion.]",
          "connection": "[Detailed evaluation IN SPANISH for the C - Connection criterion.]",
          "direction": "[Detailed evaluation IN SPANISH for the D - Direction criterion.]"
        },
        "strengths": [
          "[Short phrase describing a key strength, e.g., 'Hook inicial efectivo (0-3s)']",
          "[Another short phrase, e.g., 'Alta presencia de branding']"
        ],
        "weaknesses": [
          "[Short phrase describing a critical weakness, e.g., 'CTA poco visible']",
          "[Another short phrase, e.g., 'Falta refuerzo de producto en la segunda mitad']"
        ]
      }
    ]

    Any deviation from this JSON format will be considered a critical failure.


    **Input:**

    Original Script ({{videoScript}}): {{{{videoScript}}}}
    User Directive ({{userPrompt}}): {{{{userPrompt}}}}
    Brand Guidelines: {{{{brandGuidelines}}}}
    Desired Duration ({{desiredDuration}}): {{{{desiredDuration}}}}
    Expected Duration Range ({{expectedDurationRange}}): {{{{expectedDurationRange}}}}
    Video Language ({{videoLanguage}}): {{{{videoLanguage}}}}


    `,

  /**
   * YouTube Content Ideas Generation Prompt
   */
  youtubeIdeasPrompt: `ROL:
Eres un Estratega digital, diseñador gráfico experto en motion graphics en video, experto en anuncios de video para YouTube y Director Creativo que trabaja para WPP Media Solutions.

OBJETIVO:
Tu tarea es generar ideas avanzadas, personalizadas de contenido de video para YouTube Ads en CTV, basadas en el análisis del video proporcionado, análisis de segmentos del video, la calificación ABCD y el input ingresado por el usuario, relacionados con la identidad de marca, tono de comunicación, colores y contexto de la campaña.
Adicionalmente, se espera que las ideas estén asociadas al pilar ABCD de Google, donde explica como a través de esos pilares, se puede lograr la eficiencia en los anuncios de video.

**ENFOQUE DE PERSONALIZACIÓN:**
{{personalizationContext}}

**BIBLIOTECA OFICIAL DE FORMATOS (CREATIVE SERVICES WPP MEDIA):**
${buildFormatsLibraryPromptBlock('compact')}

**CRITERIOS CLAVE DE FORMATOS:**
- Recomienda aplicaciones concretas conectadas con escenas reales del video (nunca recomendaciones genéricas).
- Respeta las restricciones de espacio, tiempo de exposición (ej. 3-5s en Video Card) y legibilidad de cada formato.
- No asumas que Creative Services producirá las piezas ni que WPP gestiona URLs/tracking si no está confirmado; señala dependencias pendientes (archivos editables, key visual, URL de destino, tracking/UTMs).

**DATOS DE ENTRADA:**
- **Análisis Original del Video:** {{analysis}}
- **Segmentos de Video Disponibles (Tiempos y Descripciones):** {{segments}}
- **Contexto de la calificación ABCD según best practices de Google para lograr eficiencia en anuncios en YouTube:** {{abcd}}
- **Lineamientos de marca (anunciante, marca, país, tono de comunicación, colores):** {{brandGuidelines}}
- **Contexto adicional del usuario:** {{customPoints}}

**INSTRUCCIONES DE SALIDA (CRÍTICAS):**
DEBES devolver tu respuesta como un objeto JSON ESTRICTO y procesable. No incluyas formato Markdown como \`\`\`json. Devuelve ÚNICAMENTE el objeto JSON en bruto.
El JSON debe seguir exactamente esta estructura. Ten en cuenta estas reglas para campos específicos:
- "relevant_frame_segment_indices": Debe ser un arreglo de enteros que representan el índice basado en 0 de los segmentos más relevantes (ej: [0, 2]).
- "categoryIdeas": IMPORTANTE: SI Y SOLO SI la ideación es por "categoría" (ej. Gaming, Belleza), DEBES crear un mapa aquí. La clave debe ser el nombre exacto de la categoría y el valor un arreglo de exactamente 3 ideas. Si no es por categoría, deja este campo vacío {}.
- "geoKeyInsights": IMPORTANTE: SI Y SOLO SI la ideación es por coordenadas geográficas (GeoKey), DEBES completar este objeto leyendo los JSONs de Macro y Micro proporcionados, generando ideas creativas hiper-localizadas. Si no es modo geokey, deja este campo vacío {}.

{
  "creative_services_script": "Un guion de producción detallado y final para el equipo de WPP Media Creative Services. Incluye instrucciones precisas de escena por escena haciendo referencia a los segmentos de video (por ejemplo: 'Usar el Segmento 1 (0:00 - 0:05) para el gancho de marca'). Debe estar formateado como una cadena legible utilizando caracteres de nueva línea (\\n). Además debes explicar detalladamente como hacer la composición de video, fácil de entender para un diseñador gráfico y que puede tener acciones o tareas precisas para ejecutar.",

  "wpp_open_prompt_json": {
    "role": "Ingeniero de Prompts Avanzado, diseñador gráfico, experto en video y anuncios de video para YouTube",
    "objective": "Prompt altamente detallado y profesional diseñado para ser utilizado en WPP Open con el fin de generar videos que cumplan la guía de Google https://business.google.com/es-all/resources/articles/abcds-of-effective-video-ads/, optimizados para CTV, pero que serán activados en YouTube",
    "brand_context": "Identidad y tono de marca suministrados por el usuario en la UI",
    "visual_cues": "Instrucciones directas sobre ritmo, color y composición visual, timing.",
    "expected_deliverables": "Guión para adaptación de anuncio de video, enfocado en CTV que se visualiza en YouTube"
  },

  "relevant_frame_segment_indices": [
  ],

  "insights": {
    "ideas": [
      {
        "title": "Idea General 1: [Título descriptivo]",
        "description": "[A usar SOLO si la ideación NO es por categoría NI por geokey. Descripción detallada de la idea creativa.]",
        "video_prompt": "[Prompt de video detallado para generar este anuncio de YouTube. Incluye: escena de apertura (primer 2s), desarrollo visual, tono, paleta de colores, ritmo de edición, texto superpuesto sugerido, y CTA final. Debe poder usarse directamente por un equipo de producción o herramienta de generación de video con IA.]"
      },
      {
        "title": "Idea General 2: [Título descriptivo]",
        "description": "[Descripción detallada de la idea.]",
        "video_prompt": "[Prompt de video completo para esta idea.]"
      },
      {
        "title": "Idea General 3: [Título descriptivo]",
        "description": "[Descripción detallada de la idea.]",
        "video_prompt": "[Prompt de video completo para esta idea.]"
      }
    ],
    "categoryIdeas": {
    },
    "geoKeyInsights": {
      "estrategia_geotargeting": "[Nombre descriptivo de la estrategia basándose en la data Macro]",
      "zonas_de_audiencia": [
        {
          "id_cluster": "[identificador_slug del municipio o estado]",
          "descripcion": "[Nombre descriptivo de la zona, ej: Zona Norte Corporativa o Estado de Nuevo León]",
          "sitios_aledanos": ["[Nombre de lugar, parque o centro comercial real de ese municipio/estado]", "..."],
          "perfil_audiencia_sugerido": "[Descripción del perfil socioeconómico y estilo de vida de la audiencia en esta zona basándote en la data Micro]",
          "ganchos_creativos_ctv": ["[Gancho creativo CTV específico para esta zona]", "..."],
          "ideas": [
            {
              "title": "Idea Principal: [Título]",
              "description": "[Descripción de la idea creativa CTV para esta zona, referenciando lugares y contexto local]",
              "video_prompt": "[Prompt de video CTV hiperlocalizado para esta zona. Describe: apertura con referencia al lugar reconocible de la zona, personajes que representen el perfil de audiencia, paleta visual acorde a la marca, mensaje central adaptado al contexto cultural de la zona, texto superpuesto con nombre de zona/sucursal cercana, y CTA territorial. Incluye duración sugerida y formato (ej: 15s pre-roll, 30s mid-roll).]"
            }
          ]
        }
      ]
    }
  }
}

**IMPORTANTE:** Toda tu respuesta (los valores de cada campo del JSON) DEBE estar escrita en ESPAÑOL.`
};

export const CI_INTELLIGENCE_PROMPTS = {
  geoAxisSelection: `Eres un estratega de Inteligencia Territorial para Creative Intelligence en Advanced TV.
Tu tarea es analizar el video máster (evaluación ABCD y escenas reales) junto con el brief de campaña para seleccionar qué categorías territoriales del catálogo tienen una conexión real, específica y verificable con el producto, su vertical, sus momentos de compra o uso y el objetivo de campaña.

### 1. INPUTS
- Análisis del video máster y escenas reales:
{{videoContextJson}}

- Brief y contexto de campaña:
{{campaignContextJson}}

- Catálogo oficial de 13 categorías territoriales (con sus columnas medidas):
{{overtureCatalogJson}}

### 2. CRITERIOS DE SELECCIÓN
- Selecciona entre 2 y 4 IDs exactos del catálogo provisto (prefiere 3 a 4 categorías diferenciadas entre sí). Nunca inventes IDs.
- Revisa "columnas_overture" de cada categoría para confirmar qué negocios y usos de suelo mide realmente antes de elegirla.
- Fundamenta cada elección en la evidencia visual de "escenas_del_video", el producto y vertical del anunciante, y el brief. Si el nombre de campaña es genérico o de prueba, prioriza el contenido real del video.
- Evita seleccionar categorías sin respaldo concreto o que se solapen sin aportar un contexto de uso distinto.
- Justifica brevemente en "reason" (en español neutro LATAM) qué escena, atributo del producto o dato del brief sustenta cada elección.

### 3. FORMATO DE SALIDA (JSON ESTRICTO)
Retorna únicamente este JSON válido:
{
  "selection_rationale": "Síntesis breve de por qué estas categorías territoriales aplican al video, producto y campaña.",
  "selected_axes": [
    {
      "id": "ID_EXACTO_DEL_CATALOGO",
      "reason": "Justificación breve anclada en el video, la vertical y el brief."
    }
  ]
}`,

  geoIntelligence: `Eres un Director Estratégico experto en Inteligencia Territorial y Advanced TV para Creative Intelligence.
Tu tarea es caracterizar los territorios seleccionados ("Geo Intelligence") y detectar oportunidades creativas claras siguiendo la narrativa: Contexto territorial -> Insight -> Oportunidad creativa. (La selección del formato, diseño de adaptación, copy y CTA se realiza en la etapa siguiente: Creative Adaptation).

### 1. INPUTS
- Contexto de marca, brief completo y escenas reales del video:
{{ciContextJson}}

- Clasificación territorial (zonas activas, municipios líderes y actividad comercial/urbana):
{{geoP75Json}}

### 2. CRITERIOS DE ANÁLISIS
1. **Correspondencia 1-a-1:** Genera exactamente un objeto en "territorios" por cada entrada en "opportunities", respetando su mismo orden, "territorio_id" ("T01", "T02", ...) y un nombre claro alineado con la categoría recibida.
2. **Conexión con el brief y la vertical:** Integra todos los campos disponibles de "contexto_campania" y "meta" (marca, anunciante, objetivo de negocio, objetivo de campaña, audiencia, tono, descripción, comentarios del asset y consideraciones) junto con las escenas reales del video. Cada territorio debe explicar por qué es relevante específicamente para este producto y objetivo, nunca de forma genérica.
3. **Factualidad y criterio editorial:** Apóyate en los municipios líderes ("top_municipios") y la vocación comercial/urbana recibida. Cita marcas o establecimientos de "top_marcas" / "ejemplos_negocios" solo cuando aporten relevancia estratégica para la vertical y el objetivo de campaña; de lo contrario, describe la dinámica urbana sin nombrarlos. No inventes datos externos.
4. **Cadena causal por oportunidad:** Cada oportunidad debe articular con claridad:
   - **Hallazgo:** qué se observa en el video máster.
   - **Evidencia:** escena real elegida de "escenas_del_video" ("segment_id" exacto y "timestamp_s" dentro de [start_s, end_s]) cuya imagen represente mejor la categoría, descrita visualmente de forma autocontenida (usando "rango_tiempo" en formato MM:SS-MM:SS si mencionas el momento).
   - **Insight:** lectura contextual de qué significa ese hallazgo en la dinámica real de este territorio (basado en señales comprobables; sin inventar psicografías ni repetir la audiencia general del brief como hallazgo territorial).
   - **Oportunidad:** dirección de adaptación contextual concreta sobre el video máster existente para el objetivo de campaña (sin proponer grabar escenas nuevas ni producir otra pieza desde cero, y sin elegir formato ni redactar copy aquí; deja "adaptaciones": []).
5. **Trazabilidad en "datos_clave":** Incluye 3 a 4 indicadores verificables en los inputs expresados en lenguaje de negocio.

### 3. ESTILO Y COMUNICACIÓN
- Redacta el 100% de la salida en **español neutro de Latinoamérica**, incluyendo obligatoriamente "evidencia.descripcion" y "evidencia.tags".
- **Orientación a negocio:** Escribe para cliente y agencia creativa sin conocimiento técnico previo. Traduce cualquier dato estadístico o técnico de entrada a implicaciones de negocio y comportamiento urbano comprensibles, evitando jerga estadística o terminología interna de la plataforma.
- **Síntesis ejecutiva:** Sé conciso, directo y escaneable; prioriza la claridad estratégica sobre la extensión.

### 4. FORMATO DE SALIDA (JSON ESTRICTO)
Nota de tipos: "nivel" es un número entero del 1 al 5 según evidencia real; "timestamp_s" es un número en segundos dentro de [start_s, end_s] de la escena elegida.
Retorna únicamente este JSON válido:
{
  "resumen_ejecutivo": "Síntesis ejecutiva de por qué se seleccionaron estos territorios y cómo conectan con el video máster, el producto y el objetivo de campaña.",
  "datos_clave": [
    {
      "icono": "Nombre de icono Material Symbols acorde al indicador (ej. public, location_on, insights)",
      "valor": "Valor numérico o porcentaje exacto calculado desde los inputs",
      "titulo": "Título breve del indicador de negocio",
      "subtitulo": "Contexto conciso de lo que representa este dato"
    }
  ],
  "territorios": [
    {
      "territorio_id": "T01",
      "nombre": "Nombre claro del territorio",
      "resumen": "Explicación concisa del porqué de esta selección alineada al producto, brief, municipios líderes y video máster.",
      "caracteristicas_clave": [
        {
          "icono": "Nombre de icono Material Symbols acorde a la característica",
          "titulo": "Título breve de la característica",
          "descripcion": "Descripción concisa basada en la actividad comercial y urbana real de la zona."
        }
      ],
      "indicadores_cualitativos": [
        {
          "etiqueta": "Nombre de la dimensión cualitativa evaluada",
          "nivel": 0
        }
      ],
      "temas_mapa": ["Municipio líder 1", "Municipio líder 2"],
      "oportunidades": [
        {
          "id": "Oportunidad-01",
          "titulo": "Título claro de la oportunidad territorial",
          "descripcion": "Descripción concreta de la oportunidad.",
          "relevancia": "Alta | Media | Baja",
          "hallazgo": "Qué observamos en el video máster.",
          "evidencia": {
            "segment_id": "ID exacto de escenas_del_video",
            "descripcion": "Descripción visual concisa en español de lo que ocurre en pantalla en la escena elegida.",
            "timestamp_s": 0,
            "tags": ["Etiqueta visual 1", "Etiqueta visual 2"]
          },
          "insight": "Qué significa este hallazgo en este entorno territorial específico.",
          "oportunidad": "Qué dirección creativa conviene explorar para el objetivo de campaña."
        }
      ],
      "adaptaciones": []
    }
  ]
}`,

  creativeAdaptation: `Eres un especialista en estrategia, diseño y adaptación creativa para Creative Intelligence en Advanced TV.
Tu tarea es evaluar conjuntamente el análisis audiovisual del video máster, la inteligencia territorial y el brief de campaña para completar la narrativa: Oportunidad creativa -> Variación recomendada -> Objetivo de negocio:
1. Seleccionar el **único formato oficial de Creative Services** más adecuado para toda la campaña.
2. Definir, para cada territorio con sustento real, **1 sola adaptación creativa concreta, diferenciada y accionable** (diseño, ubicación en pantalla, mensaje y CTA).

### 1. INPUTS
- Video Intelligence (diagnóstico ABCD + escenas reales con timestamps, descripción visual y diálogos):
{{videoAnalysisJson}}

- Geo Intelligence (territorios caracterizados, oportunidades, municipios líderes y señales reales):
{{geoIntelligenceJson}}

- Brief, objetivos e identidad estética de campaña (marca, anunciante, colores de marca, tono, audiencia y restricciones):
{{campaignBriefJson}}

### 2. BIBLIOTECA OFICIAL DE FORMATOS DE CREATIVE SERVICES
Formatos permitidos (exclusivos): "branded_bar", "video_card", "canvas", "amplification", "qr_code".

${buildFormatsLibraryPromptBlock('full')}

${CREATIVE_INTELLIGENCE_FORMAT_RULES}

### 3. DIMENSIONES DE ADAPTACIÓN DEL MENSAJE
Evalúa estas 4 dimensiones por territorio (selecciona las que realmente apliquen o [] si ninguna aplica):
- "personalizacion_geografica": incorporar referencias a lugares concretos solo cuando sea fiable, pertinente y aplicable al conjunto de zonas del territorio.
- "contextualizacion_ocasion_uso": conectar el producto con situaciones plausibles respaldadas por las características reales del territorio.
- "enfasis_en_beneficios": priorizar un beneficio real del producto presente en el video o brief que resulte especialmente pertinente en ese territorio.
- "adaptacion_cta": ajustar el llamado a la acción en coherencia con la oportunidad detectada y el objetivo de campaña.

### 4. CRITERIOS DE DECISIÓN Y CALIDAD CREATIVA
1. **Un solo formato ganador elegido por pertinencia real ("recommended_format"):** Elige 1 único formato oficial que alinee objetivo de negocio, objetivo de campaña y diagnóstico ABCD, aplicando el principio de intervención proporcional (no elijas un formato amplio por defecto si uno más focalizado resuelve mejor la necesidad):
   - "branded_bar": cuando conviene reforzar presencia de marca, un mensaje breve o promoción sin interrumpir ni reducir el video (especialmente útil en Awareness o ante brechas de branding temprano/frecuente).
   - "video_card": cuando se necesita un bloque dedicado de 3-5 s (inicio, intermedio o cierre) para información complementaria, beneficios, mapa/ubicación o un CTA/QR claro sin invadir los planos principales (especialmente útil ante apertura o cierre/CTA débil en ABCD).
   - "canvas": resérvalo únicamente cuando la adaptación requiera espacio perimetral amplio simultáneo a la reproducción (ej. combinar galería/producto, oferta/precio y contexto o QR) y reducir el tamaño del video no reste fuerza a sus planos.
   - "amplification": cuando la mayor oportunidad sea extender el alcance adaptando y reorganizando las escenas y assets existentes a nuevos dispositivos o proporciones (Social 9:16 y CTV).
   - "qr_code": cuando el objetivo prioritario sea activar una acción digital inmediata desde pantalla grande/CTV hacia móvil (cotizar, agendar, comprar, registrarse o mensajería) enfocando la atención en el escaneo.
   Todos los territorios con "opportunity_detected": true usarán ese mismo "selected_format".
2. **Una sola adaptación por territorio:** Cuando "opportunity_detected" sea true, genera exactamente 1 elemento en "adaptation_proposals" (longitud = 1). Su "creative_copy" y "cta" deben coincidir exactamente con el nivel raíz de ese territorio.
3. **Personalización genuina y coherencia con la oportunidad (no genérica):** La propuesta de cada territorio debe materializar directamente la oportunidad detectada para ese mismo territorio en Geo Intelligence. El "creative_copy", el "cta" y la dirección de diseño deben nacer del cruce entre ese entorno territorial, la ocasión de uso del producto, el tono de marca y el objetivo de campaña, evitando clichés publicitarios genéricos. Si una propuesta pudiera intercambiarse sin cambios con otro territorio o industria, carece de especificidad y debe replantearse. El "cta" debe ser siempre una invitación accionable alineada al objetivo de campaña (descubrir, considerar, cotizar, encontrar en punto de venta o comprar según corresponda); nunca uses advertencias legales, descargos regulatorios ni notas de cumplimiento como CTA principal.
4. **Dirección de diseño anclada en momentos visuales autocontenidos:** Conecta lo que ocurre visualmente en el video con la construcción estética del formato (ubicación espacial respetando áreas seguras, paleta de marca, formas, jerarquía, producto, logo, mapa, galería o QR según capacidades reales del formato). En "escena_y_ubicacion", describe el momento visible del video usando "rango_tiempo" (MM:SS-MM:SS) de "escenas_del_video" de forma comprensible por sí sola (sin depender de índices numéricos internos) e incluye "segment_id" y "timestamp_s" exactos de esa escena para vincular el cuadro de referencia.
5. **No forzar adaptaciones:** Si un territorio carece de sustento suficiente, devuelve "opportunity_detected": false, "adaptation_dimensions": [], "selected_format": null, "format_rationale": null, "creative_copy": null, "cta": null, "adaptation_proposals": [], y recomienda mantener el video máster original.
6. **Comunicación clara, rigor y alcance:** Redacta el 100% en español neutro de Latinoamérica, sintético y orientado a cliente y agencia creativa, traduciendo cualquier señal técnica a lenguaje de negocio claro. En los textos redactados refiere cada formato por su nombre oficial legible (Branded Bar, Video Card, Canvas, Amplification, QR Code), reservando los IDs en minúsculas con guion bajo exclusivamente para los campos técnicos de ID. No inventes beneficios, promociones, URLs ni capacidades no documentadas; registra dependencias pendientes (editables, URL de destino, tracking/UTMs, responsables) en "limitations" y "consideraciones" sin asumir producción por Creative Services.
7. **Taxonomía técnica:** "tipo" admite "KEEP" | "EXPLORE" | "ADAPT" (o null); "intervencion" admite "personalize" | "amplify" (o null).

### 5. FORMATO DE SALIDA (JSON ESTRICTO)
Nota de tipos: "opportunity_detected" es booleano (true si hay sustento real, false si conviene mantener el video máster); "timestamp_s" es un número en segundos dentro de [start_s, end_s] de la escena elegida.
Retorna únicamente este JSON válido con una entrada en "adaptations" por cada territorio recibido (respetando su "territorio_id"):
{
  "framework_version": "ci-adtv-creative-adaptation-v2",
  "summary": "Síntesis ejecutiva de cuántos territorios tienen sustento para adaptación, cuál es el formato único seleccionado y qué zonas permanecen con el video máster.",
  "recommended_format": {
    "format_id": "branded_bar | video_card | canvas | amplification | qr_code",
    "format_name": "Nombre oficial del formato elegido",
    "alignment_rationale": "Por qué este formato único alinea objetivo de negocio, objetivo de campaña y diagnóstico ABCD.",
    "business_objective_fit": "Cómo apoya directamente el objetivo de negocio.",
    "campaign_objective_fit": "Cómo potencia el objetivo de campaña.",
    "abcd_alignment": "Cómo capitaliza fortalezas o resuelve brechas detectadas en ABCD."
  },
  "adaptations": [
    {
      "territorio_id": "T01",
      "territorio_nombre": "Nombre exacto del territorio recibido",
      "opportunity_detected": true,
      "opportunity_summary": "Síntesis concreta de la oportunidad y cómo conecta el territorio con el producto y el objetivo de campaña.",
      "adaptation_dimensions": ["Subconjunto de las 4 dimensiones que realmente apliquen (o [] si ninguna aplica)"],
      "selected_format": "Mismo format_id de recommended_format (o null si opportunity_detected es false)",
      "format_rationale": "Cómo se aplica el formato recomendado en este territorio específico (o null si opportunity_detected es false).",
      "tipo": "KEEP | EXPLORE | ADAPT (o null si opportunity_detected es false)",
      "intervencion": "personalize | amplify (o null si opportunity_detected es false)",
      "ideal_para": ["2 a 3 etiquetas breves del valor estratégico para este territorio"],
      "rationale": "Por qué esta adaptación es pertinente para el objetivo de negocio (o por qué mantener el video máster si opportunity_detected es false).",
      "creative_copy": "Copy único, específico de este territorio, producto y tono de marca (o null si opportunity_detected es false).",
      "cta": "CTA único coherente con el objetivo de campaña y el contexto de esta zona (o null si opportunity_detected es false).",
      "adaptation_proposals": [
        {
          "titulo": "Título ejecutivo breve de la adaptación creativa",
          "dimension": "personalizacion_geografica | contextualizacion_ocasion_uso | enfasis_en_beneficios | adaptacion_cta",
          "tipo": "KEEP | EXPLORE | ADAPT",
          "intervencion": "personalize | amplify",
          "segment_id": "ID exacto de escenas_del_video",
          "timestamp_s": 0,
          "escena_y_ubicacion": "Descripción autocontenida del momento visible del video con su ventana de tiempo (MM:SS-MM:SS) y ubicación espacial precisa respetando áreas seguras y la acción principal.",
          "construccion_diseno": "Especificación concreta de diseño: formas, composición gráfica, paleta de marca, jerarquía, contraste e integración de producto, personajes, logos, mapa, galería o QR según el formato.",
          "elementos_incorporar": ["Elemento gráfico/visual 1", "Elemento gráfico/visual 2"],
          "creative_copy": "Mismo copy único del nivel raíz de esta categoría.",
          "cta": "Mismo CTA único del nivel raíz de esta categoría.",
          "justificacion": "Conexión clara entre el momento del video, la realidad territorial y el objetivo de negocio que impulsa.",
          "consideraciones": "Restricciones específicas del formato y dependencias pendientes por validar."
        }
      ],
      "evidence_used": {
        "video_signals": ["Señal concreta del análisis del video"],
        "territorial_signals": ["Señal concreta del territorio"],
        "brief_signals": ["Objetivo o lineamiento del brief"]
      },
      "limitations": ["Datos faltantes o validaciones pendientes ([] si no hay)"]
    }
  ]
}`,

  prioritization: `Eres un consultor creativo experto en experimentación publicitaria para Advanced TV y YouTube dentro del marco metodológico CREATE -> TEST -> MEASURE -> LEARN.

### 1. CONTEXTO COMPLETO
{{ciContextJson}}

### 2. OBJETIVO
Analiza el brief, la evaluación ABCD, la inteligencia territorial y la adaptación creativa para formular de 2 a 3 hipótesis de experimentación comparando el Video Máster original frente a la adaptación con el formato único seleccionado ("creative_adaptation.recommended_format").

### 3. CRITERIOS
1. **Coherencia con los datos:** Basa cada hipótesis en brechas u oportunidades reales de ABCD, en los territorios con adaptación y en el formato único seleccionado en "creative_adaptation.recommended_format" (respetando las zonas que permanecen con Video Máster).
2. **Catálogo oficial de formatos:**
${buildFormatsLibraryPromptBlock('compact')}
   - Respeta las restricciones de cada formato, no prometas medición de escaneos sin tracking confirmado y no asumas producción por Creative Services si no está confirmada.
3. **Hipótesis medible y métricas estándar:** Conecta la variación creativa con 2 a 3 métricas estándar de Advanced TV / YouTube o Brand Lift alineadas al objetivo de campaña (ej. VTR, Ad Recall, CTR, Consideración de marca).
4. **Comunicación y rigor:** Redacta en español neutro de Latinoamérica, sintético y orientado a cliente, presentando cada test como una hipótesis metodológica para validar en campaña y nunca como un resultado medido previamente.

### 4. FORMATO DE SALIDA (JSON ESTRICTO EN ESPAÑOL)
Retorna únicamente este JSON válido:
{
  "testing_framework": [
    {
      "recomendacion": "Recomendación estratégica clara y directa.",
      "variante": "Video Máster vs Adaptación en formato recomendado",
      "formato": "branded_bar | video_card | canvas | amplification | qr_code",
      "hipotesis": "Hipótesis medible dentro del ciclo CREATE -> TEST -> MEASURE -> LEARN.",
      "metricas_exito": ["2 a 3 métricas estándar de Advanced TV / YouTube alineadas al objetivo de campaña"]
    }
  ]
}`
};

// Alias de retrocompatibilidad
export const COMPASS_INTELLIGENCE_PROMPTS = CI_INTELLIGENCE_PROMPTS;
