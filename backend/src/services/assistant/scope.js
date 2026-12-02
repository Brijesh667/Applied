import { ASSISTANT_SCOPE_REFUSAL } from "../../config/constants.js";

// Obvious requests that are never part of the tracker, even if the user
// mentions an application alongside them.
const OFF_TOPIC_TASK =
  /\b(cover letter|resume review|review (my|the) (resume|cv)|improve (my|the) (resume|cv)|mock interview|interview prep|interview preparation|career advice|write (me )?(a |an )?(poem|story|essay|joke|email|cover letter)|leetcode|homework|coding problem|debug|fix (my|this|the) code|explain (this|the) code|write (me )?(a |an )?(program|script|function|query)|translate|capital of|weather|recipe|movie|who are you|what can you do|how are you|what'?s up|tell me a joke)\b/i;

const PURE_CASUAL =
  /^(hi|hello|hey|yo|hola|namaste|thanks|thank you|ok|okay|cool|great|nice|hmm|haha|lol|good (morning|afternoon|evening))[\s!.,?]*$/i;

const APPLICATION_SIGNAL =
  /\b(applications?|applied|apply|applying|jobs?|internships?|roles?|companies|company|replies?|reply|deadlines?|due|offers?|interviews?|rejections?|status|platforms?|linkedin|naukri|internshala|career|hiring|positions?|salar(?:y|ies)|stipends?|pay|duration|notes?|overview|stats|pending|completed|recruiters?)\b/i;

const RESUME_REFERENCE = /\b(resume|cv)\b/i;

const JOB_POST_SIGNAL =
  /\b(responsibilities|qualifications|requirements|experiences?|skills?|locations?|salar(?:y|ies)|stipends?|hiring|positions?|engineers?|developers?|designers?|interns?|managers?|analysts?|consultants?|full.?time|part.?time|remote|hybrid|onsite|job description|companies|company|roles?|apply)\b/i;

function hasMemoryContext(memory) {
  return Boolean(
    memory?.draft ||
      memory?.lastApplicationId ||
      (Array.isArray(memory?.lastResults) && memory.lastResults.length > 0),
  );
}

/**
 * A cheap pre-model gate. It rejects clear off-topic messages before a
 * Gemini request is made. The system prompt and the no-tool guard still handle
 * the ambiguous cases.
 */
export function getScopeRejection({ message, memory }) {
  const text = typeof message === "string" ? message.trim() : "";
  if (!text) return null;

  const hasApplicationSignal = APPLICATION_SIGNAL.test(text);
  const hasJobSignal = JOB_POST_SIGNAL.test(text);
  const hasContext = hasMemoryContext(memory);

  if (PURE_CASUAL.test(text)) return ASSISTANT_SCOPE_REFUSAL;

  if (RESUME_REFERENCE.test(text) && !hasJobSignal) {
    return ASSISTANT_SCOPE_REFUSAL;
  }

  if (OFF_TOPIC_TASK.test(text) && !hasJobSignal) {
    return ASSISTANT_SCOPE_REFUSAL;
  }

  if (!hasApplicationSignal && !hasJobSignal) {
    if (!hasContext) return ASSISTANT_SCOPE_REFUSAL;
    if (text.length > 120) return ASSISTANT_SCOPE_REFUSAL;
  }

  return null;
}

export default getScopeRejection;
