/**
 * Draft reply from one knowledge-base passage. Same wording as the backend draft (SuggestionService.BuildDraft):
 * the knowledge base is internal, so the draft does not mention the article or its link.
 */
export function buildDraft(studentName, agentName, passageText) {
  const firstName = (studentName || '').split(' ').find(Boolean) || studentName
  return `Hello ${firstName},\n\nThank you for contacting the University Smart Helpdesk.\n\n${passageText}\n\nBest regards,\n${agentName}`
}
