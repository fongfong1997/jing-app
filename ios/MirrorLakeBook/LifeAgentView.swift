import SwiftUI

struct LifeAgentView: View {
    @EnvironmentObject private var store: FortuneStore
    @State private var question = ""
    @State private var isChartExpanded = false

    var body: some View {
        AppShell {
            GlassCard {
                VStack(alignment: .leading, spacing: 8) {
                    Text("你想问什么")
                        .font(.caption)
                        .foregroundStyle(.secondary)
                    TextEditor(text: $question)
                        .frame(minHeight: 120)
                        .padding(10)
                        .background(Color.white.opacity(0.8), in: RoundedRectangle(cornerRadius: 18, style: .continuous))
                }

                Button {
                    Task {
                        await store.requestAgentReading(question: question)
                    }
                } label: {
                    HStack {
                        if store.isAgentLoading {
                            ProgressView()
                                .tint(.white)
                        }
                        Text(store.isAgentLoading ? "分析中..." : "开始解惑")
                    }
                    .frame(maxWidth: .infinity)
                }
                .buttonStyle(.borderedProminent)
                .disabled(question.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty || store.isAgentLoading)
            }

            if store.agentMeta != nil || !store.agentMethodologyChecklist.isEmpty || !store.agentPlatformComparisonNotes.isEmpty || !store.agentSources.isEmpty {
                GlassCard {
                    SectionHeader(title: "方法与知识源", subtitle: "Agent 当前采用的方法约束与知识清单。")

                    if !store.agentMethodologyChecklist.isEmpty {
                        VStack(alignment: .leading, spacing: 10) {
                            Text("方法检查项")
                                .font(.headline)
                            ForEach(store.agentMethodologyChecklist, id: \.self) { item in
                                Text("• \(item)")
                                    .font(.subheadline)
                                    .foregroundStyle(.secondary)
                            }
                        }
                    }

                    if !store.agentSources.isEmpty {
                        VStack(alignment: .leading, spacing: 10) {
                            Text("知识源清单")
                                .font(.headline)
                            ForEach(store.agentSources) { source in
                                VStack(alignment: .leading, spacing: 4) {
                                    Text(source.title)
                                        .font(.subheadline.weight(.semibold))
                                    Text("\(source.role) · \(source.note)")
                                        .font(.caption)
                                        .foregroundStyle(.secondary)
                                }
                            }
                        }
                    }

                    if !store.agentPlatformComparisonNotes.isEmpty {
                        VStack(alignment: .leading, spacing: 10) {
                            Text("平台对比依据")
                                .font(.headline)
                            ForEach(store.agentPlatformComparisonNotes, id: \.self) { item in
                                Text("• \(item)")
                                    .font(.subheadline)
                                    .foregroundStyle(.secondary)
                            }
                        }
                    }
                }
            }

            if let result = store.agentResult {
                GlassCard {
                    SectionHeader(title: result.headline, subtitle: result.overview)

                    if let chart = store.agentResultMeta?.chart {
                        chartEvidenceCard(chart)
                    }

                    VStack(alignment: .leading, spacing: 8) {
                        Text("排盘关注点")
                            .font(.headline)
                        Text(result.chartFocus)
                            .font(.subheadline)
                            .foregroundStyle(.secondary)
                    }

                    resultSection("方法说明", items: result.methodNotes)
                    resultSection("经典框架", items: result.sourceNotes)
                    resultSection("问真 / 测测差异", items: result.platformComparison)
                    resultSection("行动建议", items: result.actions)

                    VStack(alignment: .leading, spacing: 8) {
                        Text("日期提示")
                            .font(.headline)
                        ForEach(result.calendarHints) { item in
                            VStack(alignment: .leading, spacing: 4) {
                                Text("\(item.dateLabel) · \(item.level)")
                                    .font(.subheadline.weight(.semibold))
                                Text(item.note)
                                    .font(.caption)
                                    .foregroundStyle(.secondary)
                            }
                            .padding(.vertical, 2)
                        }
                    }

                    Text(result.disclaimer)
                        .font(.caption)
                        .foregroundStyle(.secondary)
                }
            }

            if !store.lastError.isEmpty {
                GlassCard {
                    Text(store.lastError)
                        .font(.subheadline)
                        .foregroundStyle(.secondary)
                }
            }
        }
        .navigationTitle("解惑")
        .iosLargeTitle()
    }

    @ViewBuilder
    private func resultSection(_ title: String, items: [String]) -> some View {
        VStack(alignment: .leading, spacing: 8) {
            Text(title)
                .font(.headline)
            ForEach(items, id: \.self) { item in
                Text("• \(item)")
                    .font(.subheadline)
                    .foregroundStyle(.secondary)
            }
        }
    }

    @ViewBuilder
    private func chartEvidenceCard(_ chart: BaziChartPayload) -> some View {
        let nextJieText = chart.boundary.nextJie.map { "\($0.name) · \($0.at)" } ?? "未取到"
        let currentJieText = chart.boundary.currentJie.isEmpty ? "未取到" : chart.boundary.currentJie

        VStack(alignment: .leading, spacing: 12) {
            HStack(alignment: .top, spacing: 12) {
                VStack(alignment: .leading, spacing: 6) {
                    Text("本次解读依据")
                        .font(.headline)
                    Text("真太阳时盘：\(chart.lunar.baZi)")
                        .font(.subheadline.weight(.semibold))
                    Text("\(chart.analysis.location.displayName) · \(chart.analysis.trueSolarTime)")
                        .font(.subheadline)
                        .foregroundStyle(.secondary)
                }

                Spacer()

                Button {
                    withAnimation(.easeInOut(duration: 0.2)) {
                        isChartExpanded.toggle()
                    }
                } label: {
                    HStack(spacing: 6) {
                        Text(isChartExpanded ? "收起" : "展开")
                        Image(systemName: isChartExpanded ? "chevron.up" : "chevron.down")
                    }
                    .font(.caption.weight(.semibold))
                    .padding(.horizontal, 12)
                    .padding(.vertical, 8)
                    .background(Color.white.opacity(0.78), in: Capsule())
                }
                .buttonStyle(.plain)
            }

            if isChartExpanded {
                VStack(alignment: .leading, spacing: 12) {
                    VStack(alignment: .leading, spacing: 8) {
                        Text("四柱")
                            .font(.subheadline.weight(.semibold))
                        LazyVGrid(columns: Array(repeating: GridItem(.flexible()), count: 2), spacing: 10) {
                            chartMiniPillar(chart.pillars.year)
                            chartMiniPillar(chart.pillars.month)
                            chartMiniPillar(chart.pillars.day)
                            chartMiniPillar(chart.pillars.time)
                        }
                    }

                    VStack(alignment: .leading, spacing: 8) {
                        Text("精度信息")
                            .font(.subheadline.weight(.semibold))
                        chartDetailRow(title: "真太阳时", value: chart.analysis.trueSolarTime)
                        chartDetailRow(title: "当前节气", value: currentJieText)
                        chartDetailRow(title: "下一节气", value: nextJieText)
                        chartDetailRow(title: "起运时间", value: chart.yun.start.solar)
                    }
                }
                .padding(14)
                .background(Color.white.opacity(0.72), in: RoundedRectangle(cornerRadius: 18, style: .continuous))
            }
        }
    }

    @ViewBuilder
    private func chartMiniPillar(_ pillar: BaziPillarPayload) -> some View {
        VStack(alignment: .leading, spacing: 6) {
            Text(pillar.title)
                .font(.caption)
                .foregroundStyle(.secondary)
            Text(pillar.value)
                .font(.headline)
            Text(pillar.tenGodGan.isEmpty ? "十神：未标注" : "十神：\(pillar.tenGodGan)")
                .font(.caption)
                .foregroundStyle(.secondary)
            Text("藏干：\(pillar.hiddenGan.isEmpty ? "无" : pillar.hiddenGan.joined(separator: " / "))")
                .font(.caption)
                .foregroundStyle(.secondary)
            Text("纳音：\(pillar.naYin) · 五行：\(pillar.wuXing)")
                .font(.caption)
                .foregroundStyle(.secondary)
        }
        .frame(maxWidth: .infinity, alignment: .leading)
        .padding(12)
        .background(Color.white.opacity(0.68), in: RoundedRectangle(cornerRadius: 14, style: .continuous))
    }

    @ViewBuilder
    private func chartDetailRow(title: String, value: String) -> some View {
        HStack(alignment: .top, spacing: 10) {
            Text(title)
                .font(.caption)
                .foregroundStyle(.secondary)
                .frame(width: 64, alignment: .leading)
            Text(value)
                .font(.subheadline)
                .frame(maxWidth: .infinity, alignment: .leading)
        }
    }
}
