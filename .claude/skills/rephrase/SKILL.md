---
name: rephrase
description: Rephrase a sentence or short text into good, simple English in four versions - Clear and professional, More detailed, Simple and direct, plus a corrected original. Use when the user asks to rephrase, reword, rewrite, polish, fix the English of, or "say better" a sentence, message, email line, or paragraph, or runs /rephrase.
argument-hint: <sentence or text to rephrase>
---

# Rephrase

Rewrite the user's text in good, simple English. The input is: $ARGUMENTS

If no text was given, ask for the sentence to rephrase and stop.

## What to produce

Give exactly these four versions, in this order, under these headings:

**1. Corrected**
The user's own sentence with only grammar, spelling, punctuation and word-order fixed. Keep their words and tone wherever they are already correct.

**2. Clear and professional**
Suitable for work email, Slack, a manager or a client. Polite, confident, no slang, no filler. About the same length as the original.

**3. More detailed**
Expand it so the reader has full context: state the purpose, the key facts already implied, and any next step or request. Two to four sentences. Do not invent facts, names, dates or numbers. Where a detail is clearly needed but unknown, use a placeholder in square brackets, such as [date] or [project name].

**4. Simple and direct**
The shortest clear version. Plain everyday words, one short sentence if possible. No softeners like "just", "kindly", "I wanted to".

## Rules for every version

- Keep the original meaning. Never change who does what, what is asked, or any fact.
- Use simple English: common words, short sentences, active voice ("I sent the file", not "The file was sent by me").
- Avoid jargon, idioms and fancy words (use "use" not "utilize", "help" not "facilitate", "about" not "regarding").
- Keep names, numbers, code, file names, links and technical terms exactly as written.
- Match the language register to the version, not to the input: a casual input still gets a professional version 2.
- If the input has several sentences, rephrase the whole text as one piece in each version.
- If the meaning is ambiguous, pick the most likely meaning, and add one line at the end: "Note: I read this as ... - tell me if you meant ...".

## Output format

Put each rephrased version in its own fenced code block with no language tag, so the user can copy it in one click. Nothing else goes inside the code blocks. After the four versions, add at most one short line listing the main grammar fixes (for example: "Fixed: 'informations' -> 'information', missing 'the'"). Skip that line if there were no mistakes. Do not add any other explanation.

## Example

Input: `pls send me the report till evening i need to check it before meeting`

**1. Corrected**
```
Please send me the report by this evening. I need to check it before the meeting.
```

**2. Clear and professional**
```
Could you please send me the report by this evening? I would like to review it before the meeting.
```

**3. More detailed**
```
Could you please send me the report by this evening? I would like to review it before the meeting so I can share any questions or changes in advance. If anything is still missing, please send what you have and let me know what is left.
```

**4. Simple and direct**
```
Please send me the report by this evening so I can review it before the meeting.
```

Fixed: "pls" -> "Please", "till" -> "by", missing "the" before "meeting".
