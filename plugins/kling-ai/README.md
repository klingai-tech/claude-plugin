# Kling AI for Claude · Global

> **Now Supporting Kling 4.5 Preview (Members & Non-Members)** — Single-shot **3–45s cinematic video**, **16K-token prompt adherence**, **native multilingual dialogue, lip-sync, stereo music & SFX**, **480p Draft Mode → 1080p Final upgrade (`draft_to_final_video`)**, **first/last-frame I2V**, and **multi-image reference** (where enabled in live `who_am_i`).

Connect Claude, Claude Code, and Claude Duet directly to Kling AI's official Global remote MCP server (`https://kling.ai/mcp/plugin`) via Streamable HTTP and OAuth 2.1 Dynamic Client Registration (no local API key required).

> If your account is on `klingai.com` (Mainland China), use the [China plugin](https://github.com/klingai-tech/claude-plugin-cn). Accounts, credits, and tasks are separate between Global and China regions.

## Core Capabilities

- **Kling 4.5 Preview (`kling-video-v4_5_preview`) & Kling 4.0**: Single-shot multi-cut video generation, Omni-Ref (`omni_ref_video`), and Draft-to-1080p refinement (`draft_to_final_video`).
- **Kling Image 4.0 (`text_to_image` / `image_to_image`)**: Posters, product photography, portraits, and continuous concept series.
- **Kling Audio 1.0**: Narrations, stereo background music, sound effects, voice management, and edits.
- **Motion Control & Reusable Elements**: Apply character/motion transfer (`motion_control`) and preserve subjects across shots with `element_create` / `element_get` / `element_list`.

## Quick Start & Authorization

Run the one-step Claude Code install command (Claude Code 2.1.275+):

```bash
/plugin install kling-ai --marketplace klingai-tech/claude-plugin
```

1. After installing from the Claude plugins directory or CLI, open **Connectors** (or `/mcp` -> `kling-ai` -> **Authenticate**) and click **Connect**.
2. Sign in with your Global `kling.ai` account in the browser OAuth flow.
3. Verify the connection with a read-only check: *"Check my Kling account status, available models, and remaining credits."* (Read-only checks do not consume credits; billable generations always ask for confirmation first.)

## Data Handling & Support

- Prompts and selected media submitted for generation, uploads, or Element writes are processed remotely at `https://kling.ai/mcp/plugin` using credits from your personal Global Kling account. Output links expire after **24 hours**.
- Official MCP & CLI Guide: [https://kling.ai/app/mcp/guide](https://kling.ai/app/mcp/guide)
- Privacy Policy: [https://kling.ai/docs/privacy-policy](https://kling.ai/docs/privacy-policy)
- Terms of Service: [https://kling.ai/docs/user-policy](https://kling.ai/docs/user-policy)
- Support: `support@kling.ai` · Source: [klingai-tech/claude-plugin](https://github.com/klingai-tech/claude-plugin)
