import SwiftUI

struct BirthChartView: View {
    @EnvironmentObject private var store: FortuneStore

    var body: some View {
        AppShell {
            if let chart = store.remoteChart {
                chartBoard(chart)
            } else {
                GlassCard {
                    SectionHeader(title: "四柱排盘", subtitle: "命主核心骨架，用于联动吉历与个人运势。")
                    ForEach(store.chartPillars) { pillar in
                        VStack(alignment: .leading, spacing: 8) {
                            Text(pillar.title)
                                .font(.caption)
                                .foregroundStyle(.secondary)
                            Text(pillar.stemBranch)
                                .font(.system(size: 24, weight: .semibold))
                            Text(pillar.tenGod)
                                .font(.subheadline)
                            Text("藏干：\(pillar.hidden)")
                                .font(.caption)
                                .foregroundStyle(.secondary)
                        }
                        .frame(maxWidth: .infinity, alignment: .leading)
                        .padding(16)
                        .background(Color.white.opacity(0.74), in: RoundedRectangle(cornerRadius: 18, style: .continuous))
                    }
                }
            }

            GlassCard {
                SectionHeader(title: "五行分布", subtitle: "原型阶段用条形图表达五行强弱。")
                VStack(spacing: 14) {
                    ForEach(store.elements) { item in
                        VStack(alignment: .leading, spacing: 6) {
                            HStack {
                                Text(item.label)
                                Spacer()
                                Text("\(item.value)%")
                                    .foregroundStyle(.secondary)
                            }
                            GeometryReader { proxy in
                                ZStack(alignment: .leading) {
                                    Capsule().fill(Color.gray.opacity(0.12))
                                    Capsule().fill(item.color.gradient)
                                        .frame(width: proxy.size.width * CGFloat(item.value) / 100)
                                }
                            }
                            .frame(height: 10)
                        }
                    }
                }
            }

            GlassCard {
                if let usefulGodProfile = store.chartUsefulGodProfile {
                    SectionHeader(title: "喜用神与忌神", subtitle: usefulGodProfile.summary)

                    Text("依据：\(usefulGodProfile.sourceTitle) · \(usefulGodProfile.basis)")
                        .font(.caption)
                        .foregroundStyle(.secondary)

                    VStack(spacing: 12) {
                        usefulGodSection(
                            title: "喜用神",
                            items: usefulGodProfile.favorable,
                            accent: Color.red
                        )

                        usefulGodSection(
                            title: "忌神",
                            items: usefulGodProfile.unfavorable,
                            accent: Color.green
                        )
                    }

                    VStack(alignment: .leading, spacing: 8) {
                        Text("建议")
                            .font(.headline)
                        ForEach(usefulGodProfile.advice, id: \.self) { item in
                            Text("• \(item)")
                                .font(.subheadline)
                                .foregroundStyle(.secondary)
                        }
                    }

                    if !usefulGodProfile.caution.isEmpty {
                        VStack(alignment: .leading, spacing: 8) {
                            Text("少做什么")
                                .font(.headline)
                            ForEach(usefulGodProfile.caution, id: \.self) { item in
                                Text("• \(item)")
                                    .font(.subheadline)
                                    .foregroundStyle(.secondary)
                            }
                        }
                    }
                } else if store.isUsefulGodLoading {
                    HStack(spacing: 10) {
                        ProgressView()
                        Text("正在生成喜用神分析...")
                            .font(.subheadline)
                            .foregroundStyle(.secondary)
                    }
                } else {
                    SectionHeader(title: "喜用神与忌神", subtitle: "会根据当前命盘自动生成。")

                    Text("当前还没有拿到可展示的喜用神结果。你可以稍等片刻，或重新进入命格页刷新。")
                        .font(.subheadline)
                        .foregroundStyle(.secondary)
                }
            }

            GlassCard {
                SectionHeader(title: "命理摘要", subtitle: "把排盘结果翻成更容易理解的判断。")
                ForEach(store.insights) { insight in
                    VStack(alignment: .leading, spacing: 6) {
                        Text(insight.title)
                            .font(.caption)
                            .foregroundStyle(.secondary)
                        Text(insight.value)
                            .font(.headline)
                        Text(insight.description)
                            .font(.subheadline)
                            .foregroundStyle(.secondary)
                    }
                    .frame(maxWidth: .infinity, alignment: .leading)
                    .padding(.vertical, 4)
                }
            }
        }
        .hideTopNavigationBar()
    }

    @ViewBuilder
    private func usefulGodSection(title: String, items: [UsefulGodItem], accent: Color) -> some View {
        VStack(alignment: .leading, spacing: 10) {
            Text(title)
                .font(.headline)
                .foregroundStyle(accent)

            ForEach(items) { item in
                HStack(alignment: .top, spacing: 10) {
                    RoundedRectangle(cornerRadius: 3, style: .continuous)
                        .fill(accent)
                        .frame(width: 4)

                    VStack(alignment: .leading, spacing: 6) {
                        HStack(spacing: 8) {
                            Text(item.name)
                                .font(.headline)
                                .foregroundStyle(accent)
                            Text(item.role)
                                .font(.caption.weight(.semibold))
                                .foregroundStyle(accent.opacity(0.9))
                                .padding(.horizontal, 8)
                                .padding(.vertical, 4)
                                .background(accent.opacity(0.10), in: Capsule())
                        }
                        Text(item.reason)
                            .font(.subheadline)
                            .foregroundStyle(.secondary)
                    }
                }
                .frame(maxWidth: .infinity, alignment: .leading)
                .padding(12)
                .background(Color.white.opacity(0.72), in: RoundedRectangle(cornerRadius: 18, style: .continuous))
            }
        }
    }

    @ViewBuilder
    private func chartBoard(_ chart: BaziChartPayload) -> some View {
        let pillars = [chart.pillars.year, chart.pillars.month, chart.pillars.day, chart.pillars.time]
        let shenShaValues = chartBoardShenShaValues()

        GlassCard {
            VStack(spacing: 0) {
                ZStack {
                    LinearGradient(
                        colors: [
                            Color(red: 0.10, green: 0.10, blue: 0.12),
                            Color(red: 0.16, green: 0.15, blue: 0.14)
                        ],
                        startPoint: .topLeading,
                        endPoint: .bottomTrailing
                    )

                    HStack(alignment: .top, spacing: 14) {
                        VStack(alignment: .leading, spacing: 6) {
                            HStack(alignment: .center, spacing: 10) {
                                Text(store.owner.name)
                                    .font(.system(size: 22, weight: .medium))
                                    .foregroundStyle(Color(red: 0.88, green: 0.78, blue: 0.57))
                                NavigationLink("管理命主") {
                                    OwnerManagementView()
                                }
                                .font(.caption.weight(.semibold))
                                .foregroundStyle(Color(red: 0.88, green: 0.78, blue: 0.57))
                            }
                            Text("农历：\(chart.lunar.lunarDate) \(store.owner.birthtime)")
                                .font(.subheadline)
                                .foregroundStyle(.white.opacity(0.92))
                            Text("真太阳时：\(compactDateTime(chart.analysis.trueSolarTime)) \(chart.pillars.time.zhi)时")
                                .font(.subheadline)
                                .foregroundStyle(.white.opacity(0.92))
                        }

                        Spacer()
                    }
                    .padding(18)
                }
                .clipShape(RoundedRectangle(cornerRadius: 22, style: .continuous))

                VStack(spacing: 0) {
                    chartBoardHeader(pillars)
                    chartBoardRow(title: "主星", values: pillars.map(\.tenGodGan))
                    chartBoardStyledRow(title: "天干", values: pillars.map(\.gan), colorProvider: colorForGan)
                    chartBoardStyledRow(title: "地支", values: pillars.map(\.zhi), colorProvider: colorForZhi)
                    chartBoardSoftRow(title: "藏干", values: pillars.map { $0.hiddenGan.joined(separator: "\n") })
                    chartBoardSoftRow(title: "副星", values: pillars.map { $0.tenGodZhi.joined(separator: "\n") })
                    chartBoardRow(title: "空亡", values: pillars.map(\.xunKong))
                    chartBoardRow(title: "纳音", values: pillars.map(\.naYin))
                    chartBoardRow(title: "五行", values: pillars.map(\.wuXing))
                    chartBoardSoftRow(title: "神煞", values: shenShaValues, last: true)
                }
                .background(Color.white.opacity(0.82), in: RoundedRectangle(cornerRadius: 22, style: .continuous))
                .padding(.top, 14)
            }
        }
    }

    @ViewBuilder
    private func chartBoardHeader(_ pillars: [BaziPillarPayload]) -> some View {
        HStack(spacing: 0) {
            chartBoardHeaderCell("命式", width: 62, secondary: true)
            ForEach(pillars, id: \.title) { pillar in
                chartBoardHeaderCell(pillar.title, secondary: true)
            }
        }
        .padding(.vertical, 6)
        .background(Color.black.opacity(0.04))
    }

    @ViewBuilder
    private func chartBoardHeaderCell(_ text: String, width: CGFloat? = nil, secondary: Bool = false) -> some View {
        let view = Text(text)
            .font(.system(size: secondary ? 15 : 16, weight: .medium))
            .foregroundStyle(.secondary)
            .padding(.vertical, 10)

        if let width {
            view.frame(width: width, alignment: .center)
        } else {
            view.frame(maxWidth: .infinity, alignment: .center)
        }
    }

    @ViewBuilder
    private func chartBoardRow(title: String, values: [String], emphasized: Bool = false, last: Bool = false) -> some View {
        HStack(spacing: 0) {
            Text(title)
                .font(.system(size: 15, weight: .medium))
                .foregroundStyle(.secondary)
                .frame(width: 62, alignment: .center)
                .padding(.vertical, 12)

            ForEach(Array(values.enumerated()), id: \.offset) { _, value in
                Text(value.isEmpty ? "-" : value)
                    .font(.system(size: emphasized ? 28 : 16, weight: emphasized ? .semibold : .regular))
                    .foregroundStyle(emphasized ? .primary : .secondary)
                    .multilineTextAlignment(.center)
                    .frame(maxWidth: .infinity, minHeight: emphasized ? 64 : 44)
                    .padding(.horizontal, 4)
                    .padding(.vertical, emphasized ? 10 : 8)
            }
        }
        .overlay(alignment: .bottom) {
            if !last {
                Rectangle()
                    .fill(Color.black.opacity(0.06))
                    .frame(height: 1)
            }
        }
    }

    @ViewBuilder
    private func chartBoardStyledRow(title: String, values: [String], colorProvider: @escaping (String) -> Color, last: Bool = false) -> some View {
        HStack(spacing: 0) {
            Text(title)
                .font(.system(size: 15, weight: .medium))
                .foregroundStyle(.secondary)
                .frame(width: 62, alignment: .center)
                .padding(.vertical, 12)

            ForEach(Array(values.enumerated()), id: \.offset) { _, value in
                Text(value.isEmpty ? "-" : value)
                    .font(.system(size: 30, weight: .semibold))
                    .foregroundStyle(colorProvider(value))
                    .multilineTextAlignment(.center)
                    .frame(maxWidth: .infinity, minHeight: 64)
                    .padding(.horizontal, 4)
                    .padding(.vertical, 10)
            }
        }
        .overlay(alignment: .bottom) {
            if !last {
                Rectangle()
                    .fill(Color.black.opacity(0.06))
                    .frame(height: 1)
            }
        }
    }

    @ViewBuilder
    private func chartBoardSoftRow(title: String, values: [String], last: Bool = false) -> some View {
        HStack(spacing: 0) {
            Text(title)
                .font(.system(size: 15, weight: .medium))
                .foregroundStyle(.secondary)
                .frame(width: 62, alignment: .center)
                .padding(.vertical, 12)

            ForEach(Array(values.enumerated()), id: \.offset) { _, value in
                Text(value.isEmpty ? "-" : value)
                    .font(.system(size: 15, weight: .regular))
                    .foregroundStyle(Color.black.opacity(0.58))
                    .multilineTextAlignment(.center)
                    .frame(maxWidth: .infinity, minHeight: 56)
                    .padding(.horizontal, 6)
                    .padding(.vertical, 10)
                    .background(
                        RoundedRectangle(cornerRadius: 10, style: .continuous)
                            .fill(Color.black.opacity(0.025))
                    )
                    .padding(.horizontal, 4)
                    .padding(.vertical, 6)
            }
        }
        .overlay(alignment: .bottom) {
            if !last {
                Rectangle()
                    .fill(Color.black.opacity(0.06))
                    .frame(height: 1)
            }
        }
    }

    private func compactDateTime(_ value: String) -> String {
        value.replacingOccurrences(of: ":\\d{2}$", with: "", options: .regularExpression)
    }

    private func chartBoardShenShaValues() -> [String] {
        let pillarTitles = ["年柱", "月柱", "日柱", "时柱"]
        return pillarTitles.map { title in
            let matched = store.shenShaItems
                .filter { $0.matchedPillars.contains(title) }
                .map(\.name)
            return matched.isEmpty ? "-" : matched.joined(separator: "\n")
        }
    }

    private func colorForGan(_ value: String) -> Color {
        switch value {
        case "甲", "乙":
            return Color(red: 0.17, green: 0.58, blue: 0.31)
        case "丙", "丁":
            return Color(red: 0.83, green: 0.16, blue: 0.15)
        case "戊", "己":
            return Color(red: 0.63, green: 0.47, blue: 0.24)
        case "庚", "辛":
            return Color(red: 0.86, green: 0.62, blue: 0.08)
        case "壬", "癸":
            return Color(red: 0.20, green: 0.42, blue: 0.82)
        default:
            return .primary
        }
    }

    private func colorForZhi(_ value: String) -> Color {
        switch value {
        case "寅", "卯":
            return Color(red: 0.17, green: 0.58, blue: 0.31)
        case "巳", "午":
            return Color(red: 0.83, green: 0.16, blue: 0.15)
        case "辰", "戌", "丑", "未":
            return Color(red: 0.63, green: 0.47, blue: 0.24)
        case "申", "酉":
            return Color(red: 0.86, green: 0.62, blue: 0.08)
        case "亥", "子":
            return Color(red: 0.20, green: 0.42, blue: 0.82)
        default:
            return .primary
        }
    }
}
