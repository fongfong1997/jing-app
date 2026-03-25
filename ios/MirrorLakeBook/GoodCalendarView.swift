import SwiftUI

struct GoodCalendarView: View {
    @EnvironmentObject private var store: FortuneStore

    var body: some View {
        AppShell {
            GlassCard {
                almanacDeskBoard
            }

            GlassCard {
                NavigationLink {
                    LifeAgentView()
                } label: {
                    HStack {
                        VStack(alignment: .leading, spacing: 6) {
                            Text("解惑")
                                .font(.headline)
                            Text("围绕当前所选日期，继续看个人命势、方法依据和可追溯解读。")
                                .font(.subheadline)
                                .foregroundStyle(.secondary)
                        }
                        Spacer()
                        Image(systemName: "arrow.right")
                            .foregroundStyle(Color.green.opacity(0.9))
                    }
                    .padding(16)
                    .background(Color.green.opacity(0.06), in: RoundedRectangle(cornerRadius: 20, style: .continuous))
                }
                .buttonStyle(.plain)
            }
        }
        .hideTopNavigationBar()
    }

    private var almanacDeskBoard: some View {
        let date = store.selectedDate
        let day = Calendar.current.component(.day, from: date)

        return VStack(alignment: .leading, spacing: 16) {
            HStack(alignment: .firstTextBaseline) {
                VStack(alignment: .leading, spacing: 4) {
                    Text(monthEnglish(for: date).uppercased())
                        .font(.system(size: 14, weight: .semibold))
                        .foregroundStyle(Color.green.opacity(0.9))
                    Text("\(Calendar.current.component(.year, from: date))年 \(Calendar.current.component(.month, from: date))月")
                        .font(.headline)
                }
                Spacer()
                VStack(alignment: .trailing, spacing: 4) {
                    Text(weekdayText(for: date))
                        .font(.headline)
                    Text(store.almanac.lunarLabel)
                        .font(.subheadline)
                        .foregroundStyle(.secondary)
                }
            }

            HStack(alignment: .top, spacing: 12) {
                VStack(alignment: .leading, spacing: 8) {
                    Text("\(day)")
                        .font(.system(size: 124, weight: .black, design: .rounded))
                        .foregroundStyle(Color.green.opacity(0.9))
                        .minimumScaleFactor(0.7)
                        .lineLimit(1)
                    Text(store.almanac.ganzhi)
                        .font(.subheadline)
                    Text("真太阳时：\(compactDateTime(store.remoteChart?.analysis.trueSolarTime) ?? "\(store.owner.birthdate) \(store.owner.birthtime)")")
                        .font(.caption)
                        .foregroundStyle(.secondary)
                }

                VStack(alignment: .leading, spacing: 10) {
                    almanacPill("日势", value: "\(store.selectedFortune.score)")
                    almanacPill("黄道", value: store.almanac.dayType)
                    almanacPill("命主", value: "\(store.personalFortune.score)")
                }
                .frame(width: 92)
            }

            VStack(spacing: 10) {
                HStack(spacing: 10) {
                    almanacGridBox(title: "宜", lines: store.almanac.yi)
                    almanacGridBox(title: "忌", lines: store.almanac.ji)
                }

                hourLuckBox

                almanacGridBox(title: "神位方位", lines: store.almanac.gods)

                HStack(spacing: 10) {
                    almanacGridBox(title: "冲煞与彭祖", lines: [
                        "冲 \(store.almanac.chong)",
                        "煞 \(store.almanac.sha)",
                        store.almanac.pengZu
                    ])
                    almanacGridBox(title: "当日简述", lines: [
                        store.selectedFortune.title,
                        store.selectedFortune.copy
                    ])
                }
            }

            VStack(alignment: .leading, spacing: 8) {
                Text("今日提要")
                    .font(.headline)
                Text(store.selectedFortune.copy)
                    .font(.subheadline)
                    .foregroundStyle(.secondary)
                Text(store.selectedFortune.quote)
                    .font(.caption)
                    .foregroundStyle(.secondary)
            }
        }
        .padding(18)
        .background(
            RoundedRectangle(cornerRadius: 28, style: .continuous)
                .fill(
                    LinearGradient(
                        colors: [
                            Color.white.opacity(0.96),
                            Color(red: 0.98, green: 0.99, blue: 0.96)
                        ],
                        startPoint: .top,
                        endPoint: .bottom
                    )
                )
        )
        .overlay(
            RoundedRectangle(cornerRadius: 28, style: .continuous)
                .stroke(Color.black.opacity(0.06), lineWidth: 1)
        )
    }

    private func almanacPill(_ title: String, value: String) -> some View {
        VStack(spacing: 4) {
            Text(title)
                .font(.caption)
                .foregroundStyle(.secondary)
            Text(value)
                .font(.system(size: 22, weight: .bold))
                .minimumScaleFactor(0.7)
                .lineLimit(1)
        }
        .frame(maxWidth: .infinity)
        .padding(.vertical, 10)
        .background(Color.green.opacity(0.08), in: RoundedRectangle(cornerRadius: 16, style: .continuous))
    }

    private func almanacGridBox(title: String, lines: [String]) -> some View {
        let visibleLines = lines.filter { !$0.isEmpty }
        let accentColor = almanacAccentColor(for: title)
        return VStack(alignment: .leading, spacing: 8) {
            Text(title)
                .font(.system(size: 15, weight: .semibold))
                .foregroundStyle(accentColor)

            VStack(spacing: 0) {
                ForEach(Array(visibleLines.enumerated()), id: \.offset) { index, line in
                    Text(line)
                        .font(.caption)
                        .foregroundStyle(.secondary)
                        .frame(maxWidth: .infinity, alignment: .leading)
                        .padding(.horizontal, 8)
                        .padding(.vertical, 7)
                        .fixedSize(horizontal: false, vertical: true)
                        .overlay(alignment: .bottom) {
                            if index != visibleLines.count - 1 {
                                Rectangle()
                                    .fill(Color.black.opacity(0.06))
                                    .frame(height: 1)
                            }
                        }
                }
            }
            .background(Color.black.opacity(0.025), in: RoundedRectangle(cornerRadius: 12, style: .continuous))
        }
        .frame(maxWidth: .infinity, minHeight: 110, alignment: .topLeading)
        .padding(12)
        .background(
            RoundedRectangle(cornerRadius: 18, style: .continuous)
                .fill(Color.black.opacity(0.03))
        )
        .overlay(
            RoundedRectangle(cornerRadius: 18, style: .continuous)
                .stroke(accentColor.opacity(0.18), lineWidth: 1)
        )
    }

    private var hourLuckLines: [(name: String, level: String)] {
        [
            ("子时", "吉"),
            ("丑时", "平"),
            ("寅时", "吉"),
            ("卯时", "平"),
            ("辰时", "中"),
            ("巳时", "忌"),
            ("午时", "吉"),
            ("未时", "平"),
            ("申时", "吉"),
            ("酉时", "平"),
            ("戌时", "中"),
            ("亥时", "吉")
        ]
    }

    private var hourLuckBox: some View {
        return VStack(alignment: .leading, spacing: 8) {
            Text("时辰吉凶")
                .font(.system(size: 15, weight: .semibold))
                .foregroundStyle(Color.green.opacity(0.9))

            LazyVGrid(columns: Array(repeating: GridItem(.flexible(), spacing: 8), count: 4), spacing: 8) {
                ForEach(hourLuckLines, id: \.name) { item in
                    VStack(spacing: 4) {
                        Text(item.name)
                            .font(.caption)
                            .foregroundStyle(.secondary)
                        Text(item.level)
                            .font(.system(size: 16, weight: .bold))
                            .foregroundStyle(hourLuckColor(for: item.level))
                    }
                    .frame(maxWidth: .infinity, minHeight: 52)
                    .background(Color.black.opacity(0.025), in: RoundedRectangle(cornerRadius: 10, style: .continuous))
                }
            }
        }
        .frame(maxWidth: .infinity, alignment: .topLeading)
        .padding(12)
        .background(
            RoundedRectangle(cornerRadius: 18, style: .continuous)
                .fill(Color.green.opacity(0.04))
        )
        .overlay(
            RoundedRectangle(cornerRadius: 18, style: .continuous)
                .stroke(Color.green.opacity(0.18), lineWidth: 1)
        )
    }

    private func hourLuckColor(for level: String) -> Color {
        switch level {
        case "吉":
            return Color.green
        case "平":
            return Color.orange
        case "中":
            return Color.brown
        case "忌":
            return Color.red
        default:
            return .secondary
        }
    }

    private func almanacAccentColor(for title: String) -> Color {
        switch title {
        case "宜":
            return Color.red.opacity(0.9)
        case "忌":
            return Color.green.opacity(0.9)
        default:
            return Color.green.opacity(0.9)
        }
    }

    private func weekdayText(for date: Date) -> String {
        let formatter = DateFormatter()
        formatter.locale = Locale(identifier: "en_US")
        formatter.dateFormat = "EEEE"
        return formatter.string(from: date).capitalized
    }

    private func monthEnglish(for date: Date) -> String {
        let formatter = DateFormatter()
        formatter.locale = Locale(identifier: "en_US")
        formatter.dateFormat = "MMMM"
        return formatter.string(from: date)
    }

    private func compactDateTime(_ value: String?) -> String? {
        guard let value else { return nil }
        return value.replacingOccurrences(of: ":\\d{2}$", with: "", options: .regularExpression)
    }
}
