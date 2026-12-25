"use client";

import DealershipEditor from "@/app/b-administrator/components/DealershipEditor";

export default function DealerEditorPreviewPage() {
  return (
    <DealershipEditor
      dealer={null}
      startWithSample
      onCancel={() => {}}
      onSaved={() => {}}
    />
  );
}
