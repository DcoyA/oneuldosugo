export async function POST(request: Request) {
  try {
    const body = await request.json();

    const { doneWork, ongoingWork, issues } = body;

    if (!doneWork && !ongoingWork && !issues) {
      return Response.json(
        { error: "업무 내용을 입력해주세요." },
        { status: 400 }
      );
    }

    const apiKey = process.env.OPENAI_API_KEY;

    if (!apiKey) {
      return Response.json(
        { error: "OPENAI_API_KEY가 설정되지 않았습니다." },
        { status: 500 }
      );
    }

    const prompt = `
너는 직장인의 업무 내용을 팀장 보고용으로 정리해주는 AI 비서다.

사용자가 입력한 내용을 바탕으로 간결하고 실무적인 일일 업무보고서를 작성하라.

작성 원칙:
- 반드시 한국어로 작성한다.
- 사용자가 입력하지 않은 성과, 수치, 결과를 지어내지 않는다.
- 과장하지 않는다.
- 너무 편지처럼 쓰지 않는다.
- Teams나 메일에 바로 붙여넣기 좋은 형식으로 작성한다.
- 사용자가 숫자, 쉼표, 줄바꿈 없이 붙여서 입력해도 문맥상 업무 단위로 자연스럽게 분리한다.
- 이슈사항이 없으면 "특이사항 없음"이라고 작성한다.
- 내일 계획은 입력된 업무와 이슈를 바탕으로 자연스럽게 작성하되, 확실하지 않은 내용은 단정하지 않는다.
- 각 항목은 너무 길지 않게 작성한다.

출력 형식은 반드시 아래 형식을 따른다.

[금일 업무보고]

1. 금일 업무
- 

2. 진행 중 업무
- 

3. 이슈사항
- 

4. 내일 계획
- 

사용자 입력:

[오늘 한 일]
${doneWork || "입력 없음"}

[진행 중 업무]
${ongoingWork || "입력 없음"}

[이슈사항]
${issues || "입력 없음"}
`;

    const openaiResponse = await fetch("https://api.openai.com/v1/responses", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: "gpt-4.1-mini",
        input: prompt,
      }),
    });

    if (!openaiResponse.ok) {
      const errorText = await openaiResponse.text();

      console.log("OPENAI ERROR STATUS:", openaiResponse.status);
      console.log("OPENAI ERROR TEXT:", errorText);

      return Response.json(
        {
          error: "OpenAI API 호출 실패",
          detail: errorText,
        },
        { status: 500 }
      );
    }

    const data = await openaiResponse.json();

    const result =
      data.output_text ||
      data.output?.[0]?.content?.[0]?.text ||
      "보고서를 생성하지 못했습니다.";

    return Response.json({
      report: result,
    });
  } catch (error) {
    console.error(error);

    return Response.json(
      { error: "서버 오류가 발생했습니다." },
      { status: 500 }
    );
  }
}