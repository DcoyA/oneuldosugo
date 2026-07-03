"use client";

import { useState } from "react";

export default function Home() {
  const [doneWork, setDoneWork] = useState("");
  const [ongoingWork, setOngoingWork] = useState("");
  const [issues, setIssues] = useState("");
  const [report, setReport] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const generateReport = async () => {
    setLoading(true);
    setError("");
    setReport("");

    try {
      const response = await fetch("/api/generate", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          doneWork,
          ongoingWork,
          issues,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          `${data.error || "보고서 생성에 실패했습니다."}\n${data.detail || ""}`
        );
      }

      setReport(data.report);
    } catch (err: any) {
      setError(err.message || "알 수 없는 오류가 발생했습니다.");
    } finally {
      setLoading(false);
    }
  };

  const copyReport = async () => {
    if (!report) return;

    await navigator.clipboard.writeText(report);
    alert("보고서가 복사되었습니다.");
  };

  return (
    <main className="min-h-screen bg-gray-100 px-4 py-10">
      <div className="mx-auto max-w-3xl rounded-2xl bg-white p-8 shadow">
        <div className="mb-8">
          <h1 className="mb-2 text-4xl font-bold">오늘도 수고 👏</h1>
          <p className="text-gray-600">
            오늘 한 일을 대충 적어도, 팀장에게 보낼 수 있는 업무보고서로 정리해드립니다.
          </p>
        </div>

        <div className="space-y-6">
          <div>
            <label className="mb-2 block font-semibold">오늘 한 일</label>
            <textarea
              className="w-full rounded-lg border p-3 outline-none focus:border-blue-500"
              rows={5}
              value={doneWork}
              onChange={(e) => setDoneWork(e.target.value)}
              placeholder="예) 고객사 미팅, 제안서 수정, 견적 검토, 내부 회의 참석"
            />
          </div>

          <div>
            <label className="mb-2 block font-semibold">진행 중 업무</label>
            <textarea
              className="w-full rounded-lg border p-3 outline-none focus:border-blue-500"
              rows={4}
              value={ongoingWork}
              onChange={(e) => setOngoingWork(e.target.value)}
              placeholder="예) ERP 구축 프로젝트, 신규 서비스 기획안 작성"
            />
          </div>

          <div>
            <label className="mb-2 block font-semibold">이슈사항</label>
            <textarea
              className="w-full rounded-lg border p-3 outline-none focus:border-blue-500"
              rows={4}
              value={issues}
              onChange={(e) => setIssues(e.target.value)}
              placeholder="예) 협력사 일정 지연, 추가 확인 필요 사항"
            />
          </div>

          <button
            onClick={generateReport}
            disabled={loading}
            className="rounded-lg bg-blue-600 px-6 py-3 font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-gray-400"
          >
            {loading ? "보고서 생성 중..." : "업무보고 생성"}
          </button>

          {error && (
            <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-red-600">
              {error}
            </div>
          )}

          {report && (
            <div className="mt-8 rounded-xl border bg-gray-50 p-6">
              <div className="mb-4 flex items-center justify-between">
                <h2 className="text-2xl font-bold">생성된 업무보고</h2>
                <button
                  onClick={copyReport}
                  className="rounded-lg bg-gray-900 px-4 py-2 text-sm font-semibold text-white hover:bg-black"
                >
                  복사
                </button>
              </div>

              <pre className="whitespace-pre-wrap rounded-lg bg-white p-4 text-sm leading-7 text-gray-800">
                {report}
              </pre>
            </div>
          )}
        </div>
      </div>
    </main>
  );
}