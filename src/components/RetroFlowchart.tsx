import React from 'react';

interface RetroFlowchartProps {
  projectId: string;
}

export default function RetroFlowchart({ projectId }: RetroFlowchartProps) {
  // Return different flowchart architectures based on projectId
  switch (projectId) {
    case 'proj-1': // CardioLung: AI-Driven Heart and Lung Analysis
      return (
        <div className="mt-3 pt-3 border-t border-[#0f380f]/15 font-mono text-[#0f380f]" id="cardiolung_flowchart">
          <div className="text-[10px] font-bold uppercase tracking-wider mb-2 flex items-center gap-1">
            System Flow: Acoustic DSP & CNN
          </div>
          <div className="flex flex-col items-center text-[9px] leading-tight space-y-1">
            {/* Step 1 */}
            <div className="w-[170px] bg-[#0f380f]/5 border border-[#0f380f]/30 p-1 rounded-xs text-center font-bold">
              [Acoustic Audio Input]
              <div className="text-[8px] font-normal text-black/60 mt-0.5">Captures heart & lung acoustics</div>
            </div>

            {/* Down Arrow */}
            <div className="text-[#0f380f]/60 font-bold leading-none h-3 select-none flex items-center justify-center">
              |
            </div>

            {/* Step 2 */}
            <div className="w-[170px] bg-[#0f380f]/5 border border-[#0f380f]/30 p-1 rounded-xs text-center font-bold">
              [Librosa DSP Preprocess]
              <div className="text-[8px] font-normal text-black/60 mt-0.5">Converts audio to Mel Spectrograms</div>
            </div>

            {/* Down Arrow */}
            <div className="text-[#0f380f]/60 font-bold leading-none h-3 select-none flex items-center justify-center">
              |
            </div>

            {/* Step 3 */}
            <div className="w-[170px] bg-[#0f380f]/5 border border-[#0f380f]/30 p-1 rounded-xs text-center font-bold">
              [TensorFlow Multimodal CNN]
              <div className="text-[8px] font-normal text-black/60 mt-0.5">Dual-channel deep learning network</div>
            </div>

            {/* Branch Divider */}
            <div className="w-[160px] flex flex-col items-center">
              <div className="text-[#0f380f]/60 font-bold leading-none select-none h-1.5">
                |
              </div>
              <div className="w-[110px] h-1.5 border-t border-x border-[#0f380f]/50"></div>
              <div className="w-[110px] flex justify-between text-[#0f380f]/60 font-bold leading-none select-none -mt-1 mb-0.5">
                <span>v</span>
                <span>v</span>
              </div>
            </div>

            {/* Step 4 Splits */}
            <div className="w-full flex justify-center gap-2">
              <div className="w-[90px] bg-[#0f380f]/5 border border-[#0f380f]/30 p-1 rounded-xs text-center font-bold">
                Cardiac
                <div className="text-[7.5px] font-normal text-black/60 mt-0.5">92.15% Accuracy</div>
              </div>
              <div className="w-[90px] bg-[#0f380f]/5 border border-[#0f380f]/30 p-1 rounded-xs text-center font-bold">
                Pulmonary
                <div className="text-[7.5px] font-normal text-black/60 mt-0.5">90.50% Accuracy</div>
              </div>
            </div>
          </div>
        </div>
      );

    case 'proj-2': // Real-Time Fake News Detection
      return (
        <div className="mt-3 pt-3 border-t border-[#0f380f]/15 font-mono text-[#0f380f]" id="fakenews_flowchart">
          <div className="text-[10px] font-bold uppercase tracking-wider mb-2 flex items-center gap-1">
            System Flow: Hybrid BERT-CNN
          </div>
          <div className="flex flex-col items-center text-[9px] leading-tight space-y-1">
            {/* Step 1 */}
            <div className="w-[170px] bg-[#0f380f]/5 border border-[#0f380f]/30 p-1 rounded-xs text-center font-bold">
              [Unstructured News Input]
              <div className="text-[8px] font-normal text-black/60 mt-0.5">Input text or article URL</div>
            </div>

            {/* Down Arrow */}
            <div className="text-[#0f380f]/60 font-bold leading-none h-3 select-none flex items-center justify-center">
              |
            </div>

            {/* Step 2 */}
            <div className="w-[170px] bg-[#0f380f]/5 border border-[#0f380f]/30 p-1 rounded-xs text-center font-bold">
              [Hybrid BERT Tokenizer]
              <div className="text-[8px] font-normal text-black/60 mt-0.5">PyTorch embedding & feature maps</div>
            </div>

            {/* Down Arrow */}
            <div className="text-[#0f380f]/60 font-bold leading-none h-3 select-none flex items-center justify-center">
              |
            </div>

            {/* Step 3 */}
            <div className="w-[170px] bg-[#0f380f]/5 border border-[#0f380f]/30 p-1 rounded-xs text-center font-bold">
              [Gemini Fact-Check Node]
              <div className="text-[8px] font-normal text-black/60 mt-0.5">Vets external sources & claims</div>
            </div>

            {/* Branch Divider */}
            <div className="w-[160px] flex flex-col items-center">
              <div className="text-[#0f380f]/60 font-bold leading-none select-none h-1.5">
                |
              </div>
              <div className="w-[110px] h-1.5 border-t border-x border-[#0f380f]/50"></div>
              <div className="w-[110px] flex justify-between text-[#0f380f]/60 font-bold leading-none select-none -mt-1 mb-0.5">
                <span>v</span>
                <span>v</span>
              </div>
            </div>

            {/* Step 4 Splits */}
            <div className="w-full flex justify-center gap-2">
              <div className="w-[90px] bg-[#0f380f]/5 border border-[#0f380f]/30 p-1 rounded-xs text-center font-bold">
                F1-Score
                <div className="text-[7.5px] font-normal text-black/60 mt-0.5">94.9% (96.2% Acc)</div>
              </div>
              <div className="w-[90px] bg-[#0f380f]/5 border border-[#0f380f]/30 p-1 rounded-xs text-center font-bold">
                Explainer
                <div className="text-[7.5px] font-normal text-black/60 mt-0.5">LIME / SHAP Plots</div>
              </div>
            </div>
          </div>
        </div>
      );

    case 'proj-3': // AI Sales Intelligence Platform
      return (
        <div className="mt-3 pt-3 border-t border-[#0f380f]/15 font-mono text-[#0f380f]" id="sales_intel_flowchart">
          <div className="text-[10px] font-bold uppercase tracking-wider mb-2 flex items-center gap-1">
            System Flow: Sales Intelligence
          </div>
          <div className="flex flex-col items-center text-[9px] leading-tight space-y-1">
            {/* Step 1 */}
            <div className="w-[170px] bg-[#0f380f]/5 border border-[#0f380f]/30 p-1 rounded-xs text-center font-bold">
              [Playwright Scrapers]
              <div className="text-[8px] font-normal text-black/60 mt-0.5">Extracts Glassdoor/social profiles</div>
            </div>

            {/* Down Arrow */}
            <div className="text-[#0f380f]/60 font-bold leading-none h-3 select-none flex items-center justify-center">
              |
            </div>

            {/* Step 2 */}
            <div className="w-[170px] bg-[#0f380f]/5 border border-[#0f380f]/30 p-1 rounded-xs text-center font-bold">
              [FastAPI Backend Handler]
              <div className="text-[8px] font-normal text-black/60 mt-0.5">Manages concurrency & cache queues</div>
            </div>

            {/* Down Arrow */}
            <div className="text-[#0f380f]/60 font-bold leading-none h-3 select-none flex items-center justify-center">
              |
            </div>

            {/* Step 3 */}
            <div className="w-[170px] bg-[#0f380f]/5 border border-[#0f380f]/30 p-1 rounded-xs text-center font-bold">
              [Llama 3 LLM classifier]
              <div className="text-[8px] font-normal text-black/60 mt-0.5">Synthesizes company intelligence</div>
            </div>

            {/* Down Arrow */}
            <div className="text-[#0f380f]/60 font-bold leading-none h-3 select-none flex items-center justify-center">
              |
            </div>

            {/* Step 4 */}
            <div className="w-[170px] bg-[#0f380f]/5 border border-[#0f380f]/30 p-1 rounded-xs text-center font-bold">
              [Personalized Outbound Engine]
              <div className="text-[8px] font-normal text-black/60 mt-0.5">Generates targeted campaign emails</div>
            </div>
          </div>
        </div>
      );

    default: // Custom fallback
      return (
        <div className="mt-3 pt-3 border-t border-[#0f380f]/15 font-mono text-[#0f380f]" id="custom_flowchart">
          <div className="text-[10px] font-bold uppercase tracking-wider mb-2 flex items-center gap-1">
            System Flowchart: SMS Delivery
          </div>
          <div className="flex flex-col items-center text-[9px] leading-tight space-y-1">
            <div className="w-[170px] bg-[#0f380f]/5 border border-[#0f380f]/30 p-1 rounded-xs text-center font-bold">
              [Sender Terminal Device]
              <div className="text-[8px] font-normal text-black/60 mt-0.5">Dispatches portfolio text SMS</div>
            </div>

            <div className="text-[#0f380f]/60 font-bold leading-none h-3 select-none flex items-center justify-center">
              |
            </div>

            <div className="w-[170px] bg-[#0f380f]/5 border border-[#0f380f]/30 p-1 rounded-xs text-center font-bold">
              [Indie SMS Router Gate]
              <div className="text-[8px] font-normal text-black/60 mt-0.5">Buffers, parses & sanitizes payload</div>
            </div>

            <div className="text-[#0f380f]/60 font-bold leading-none h-3 select-none flex items-center justify-center">
              |
            </div>

            <div className="w-[170px] bg-[#0f380f]/5 border border-[#0f380f]/30 p-1 rounded-xs text-center font-bold">
              [Nokia LCD Message Queue]
              <div className="text-[8px] font-normal text-black/60 mt-0.5">Dynamically appends to local SMS feed</div>
            </div>
          </div>
        </div>
      );
  }
}
