Phase 1 — Project foundation
Start here

- React + Node.js + Express setup.
- MySQL + Sequelize configuration.
- YouTube URL validation.
- YouTube metadata retrieval.
- Embedded video preview.
Deliverable: User can submit a YouTube URL and see video information.

Phase 2 — Media processing
- Authorized video file acquisition/upload.
- FFmpeg integration.
- Extract representative frames.
- Extract audio.
- Temporary file management.
Deliverable: Backend can produce usable video frames and audio.

Phase 3 — AI visual analysis
- Integrate hosted vision API.
- Analyze extracted frames.
- Identify scenes and visual styles.
- Describe camera angles and movements.
- Return structured JSON.
Deliverable: Scene-by-scene visual analysis.

Phase 4 — Audio intelligence
- Integrate speech-to-text API.
- Extract narration and dialogue.
- Preserve timestamps.
- Analyze basic audio characteristics.
Deliverable: Video transcript and audio information.

Phase 5 — LLM reasoning
- Combine visual and audio results.
- Design system prompts.
- Generate recreation prompts.
- Generate complete recreation blueprint.
- Validate structured responses.
Deliverable: The first complete y2bverse AI report.

Phase 6 — RAG implementation
- Divide analysis into searchable chunks.
- Generate embeddings.
- Introduce vector storage.
- Retrieve relevant scenes and transcript sections.
- Connect retrieved context to the LLM.
Deliverable: Users can ask questions about analyzed videos.

Phase 7 — Product completion
- Analysis progress interface.
- Report presentation.
- Error handling and retries.
- Caching and API usage limits.
- Testing and deployment.
Deliverable: Functional MVP ready for initial users.