# AI Conversation Records (`ai-chats/`)

This folder is reserved for preserving the **actual** AI prompts and responses used to build **FileSure – Company Intelligence**, as requested for the internship evaluation.

No fabricated or reconstructed conversations are stored here.

## How to Export and Preserve Your Actual Antigravity Conversations

1. **Copy from the Antigravity UI**:
   - Open your conversation in Antigravity.
   - Copy the relevant prompts and responses you want to submit into dated Markdown files in this folder, for example:
     - `ai-chats/01-project-setup-and-dataset.md`
     - `ai-chats/02-search-engine-and-ui.md`
     - `ai-chats/03-continuation-and-verification.md`
2. **Locate the raw conversation transcript on disk (Windows)**:
   - Antigravity saves conversation transcripts under:
     ```text
     C:\Users\<username>\.gemini\antigravity\brain\<conversation-id>\.system_generated\logs\transcript.jsonl
     ```
   - You can convert or quote authentic exchanges from that transcript into readable Markdown before committing to GitHub.
   - Avoid committing raw log directories or sensitive personal paths; keep only clean, authentic prompt/response excerpts.
3. **Recommended structure for each Markdown file**:
   ```markdown
   # Session Title (YYYY-MM-DD)

   ## User Prompt
   <paste exact prompt>

   ## AI Response Summary / Key Outputs
   <paste actual response or relevant code/verification output>
   ```
