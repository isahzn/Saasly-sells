"use client";

import { ReportScreen } from "@/components/ReportScreen";
import { PreviewBadge } from "@/app/preview/preview-badge";
import { PREVIEW_REPORT } from "@/app/preview/data";
import { computeVerdict } from "@/lib/report";

const noop = () => undefined;

export default function PreviewReportPage() {
  return (
    <>
      <ReportScreen
        report={PREVIEW_REPORT}
        verdict={computeVerdict(PREVIEW_REPORT)}
        audio={null}
        fromHistory
        onAnswers={noop}
        onNotes={noop}
        onRoutingNotes={noop}
        onNew={noop}
      />
      <PreviewBadge />
    </>
  );
}
