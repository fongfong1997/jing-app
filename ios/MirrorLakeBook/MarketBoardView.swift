import SwiftUI

struct MarketBoardView: View {
    @EnvironmentObject private var store: FortuneStore

    var body: some View {
        AppShell {
            GlassCard {
                HStack(spacing: 12) {
                    ForEach(store.marketFlowCards) { item in
                        VStack(alignment: .leading, spacing: 8) {
                            HStack {
                                Text(item.subtitle)
                                    .font(.caption.weight(.semibold))
                                    .foregroundStyle(Color(red: 0.88, green: 0.78, blue: 0.57))
                                    .padding(.horizontal, 8)
                                    .padding(.vertical, 4)
                                    .background(Color.white.opacity(0.08), in: Capsule())
                                Spacer()
                            }
                            if !item.title.isEmpty {
                                Text(item.title)
                                    .font(.caption)
                                    .foregroundStyle(.white.opacity(0.68))
                            }
                            Text(item.value)
                                .font(.title3.weight(.semibold))
                                .foregroundStyle(.white)
                                .lineLimit(1)
                                .minimumScaleFactor(0.75)
                            if !item.note.isEmpty {
                                Text(item.note)
                                    .font(.caption)
                                    .foregroundStyle(.white.opacity(0.68))
                                    .lineLimit(2)
                            }
                        }
                        .frame(maxWidth: .infinity, minHeight: 116, alignment: .topLeading)
                        .padding(14)
                        .background(
                            LinearGradient(
                                colors: [
                                    Color(red: 0.13, green: 0.12, blue: 0.13),
                                    Color(red: 0.18, green: 0.16, blue: 0.17)
                                ],
                                startPoint: .topLeading,
                                endPoint: .bottomTrailing
                            ),
                            in: RoundedRectangle(cornerRadius: 18, style: .continuous)
                        )
                    }
                }
            }

            GlassCard {
                HStack(alignment: .top) {
                    Text(store.marketMonthLabel)
                        .font(.system(size: 26, weight: .semibold))
                    Spacer()
                    HStack(spacing: 10) {
                        Button(action: store.previousMarketMonth) {
                            Image(systemName: "chevron.left")
                        }
                        .buttonStyle(.bordered)

                        Button(action: store.nextMarketMonth) {
                            Image(systemName: "chevron.right")
                        }
                        .buttonStyle(.bordered)
                    }
                }

                ScrollViewReader { proxy in
                    ScrollView(.horizontal, showsIndicators: false) {
                        LazyHStack(spacing: 10) {
                            ForEach(store.flowDayStrip) { cell in
                                flowDayCell(cell)
                                    .containerRelativeFrame(.horizontal, count: 7, spacing: 10)
                                    .id(cell.id)
                            }
                        }
                        .scrollTargetLayout()
                    }
                    .scrollTargetBehavior(.viewAligned)
                    .onAppear {
                        proxy.scrollTo(FortuneStore.dayKey(from: store.selectedDate), anchor: .center)
                    }
                    .onChange(of: store.selectedDate) { _, newValue in
                        proxy.scrollTo(FortuneStore.dayKey(from: newValue), anchor: .center)
                    }
                }
            }

            GlassCard {
                SectionHeader(
                    title: "\(store.selectedDate.formatted(.dateTime.month().day())) · \(store.selectedFlowDayGanzhi)",
                    subtitle: "平铺显示 12 时辰，左右滑动即可继续选择。"
                )

                ScrollView(.horizontal, showsIndicators: false) {
                    LazyHStack(spacing: 10) {
                        ForEach(store.flowHours) { item in
                            Button {
                                store.selectFlowHour(item.label)
                            } label: {
                                VStack(alignment: .leading, spacing: 8) {
                                    HStack {
                                        Text(item.label)
                                            .font(.headline)
                                            .foregroundStyle(.primary)
                                        Spacer()
                                        Text(item.level)
                                            .font(.caption.weight(.semibold))
                                            .foregroundStyle(levelColor(item.level))
                                    }

                                    Text(item.range)
                                        .font(.caption)
                                        .foregroundStyle(.secondary)

                                    Text(item.note)
                                        .font(.caption)
                                        .foregroundStyle(.secondary)
                                        .lineLimit(2)

                                    Text("\(item.score)")
                                        .font(.title3.weight(.semibold))
                                        .foregroundStyle(.primary)
                                }
                                .frame(width: 144, alignment: .topLeading)
                                .frame(minHeight: 108, alignment: .topLeading)
                                .padding(14)
                                .background(
                                    item.isSelected ? store.currentSkin.soft : Color.white.opacity(0.72),
                                    in: RoundedRectangle(cornerRadius: 18, style: .continuous)
                                )
                                .overlay {
                                    RoundedRectangle(cornerRadius: 18, style: .continuous)
                                        .stroke(item.isSelected ? store.currentSkin.primary.opacity(0.55) : Color.clear, lineWidth: 2)
                                }
                            }
                            .buttonStyle(.plain)
                        }
                    }
                }
            }
        }
        .hideTopNavigationBar()
    }

    @ViewBuilder
    private func flowDayCell(_ cell: CalendarDayCell) -> some View {
        if let date = cell.date, let level = cell.level {
            Button {
                store.select(date: date)
            } label: {
                VStack(spacing: 8) {
                    Circle()
                        .fill(level.color)
                        .frame(width: 8, height: 8)

                    Text(cell.label)
                        .font(.system(size: 22, weight: .semibold))
                        .foregroundStyle(.primary)

                    Text(store.flowDayGanzhi(for: date))
                        .font(.caption.weight(.semibold))
                        .foregroundStyle(.secondary)

                    Text(level.title)
                        .font(.caption)
                        .foregroundStyle(.secondary)
                }
                .frame(maxWidth: .infinity, minHeight: 108)
                .padding(.vertical, 10)
                .background(
                    Color.white.opacity(cell.isSelected ? 0.9 : 0.72),
                    in: RoundedRectangle(cornerRadius: 16, style: .continuous)
                )
                .overlay {
                    RoundedRectangle(cornerRadius: 16, style: .continuous)
                        .stroke(cell.isSelected ? store.currentSkin.primary.opacity(0.6) : Color.clear, lineWidth: 2)
                }
            }
            .buttonStyle(.plain)
        } else {
            RoundedRectangle(cornerRadius: 16, style: .continuous)
                .fill(Color.clear)
                .frame(height: 86)
        }
    }

    private func levelColor(_ value: String) -> Color {
        switch value {
        case "吉":
            return .red
        case "平":
            return .orange
        default:
            return .secondary
        }
    }
}
