import SwiftUI

struct AppShell<Content: View>: View {
    @EnvironmentObject private var store: FortuneStore
    let content: Content

    init(@ViewBuilder content: () -> Content) {
        self.content = content()
    }

    var body: some View {
        ZStack {
            LinearGradient(
                colors: store.currentSkin.boardBackground,
                startPoint: .topLeading,
                endPoint: .bottomTrailing
            )
            .ignoresSafeArea()

            ScrollView {
                VStack(spacing: 20) {
                    content
                }
                .padding(.horizontal, 20)
                .padding(.top, 12)
                .padding(.bottom, 32)
            }
        }
    }
}

struct GlassCard<Content: View>: View {
    @EnvironmentObject private var store: FortuneStore
    let content: Content

    init(@ViewBuilder content: () -> Content) {
        self.content = content()
    }

    var body: some View {
        VStack(alignment: .leading, spacing: 14) {
            content
        }
        .padding(18)
        .background(.ultraThinMaterial, in: RoundedRectangle(cornerRadius: 24, style: .continuous))
        .overlay(
            RoundedRectangle(cornerRadius: 24, style: .continuous)
                .stroke(store.currentSkin.primary.opacity(0.12), lineWidth: 1)
        )
        .shadow(color: Color.black.opacity(0.06), radius: 18, x: 0, y: 10)
    }
}

struct SectionHeader: View {
    let title: String
    let subtitle: String

    var body: some View {
        VStack(alignment: .leading, spacing: 6) {
            Text(title)
                .font(.system(size: 26, weight: .semibold))
            Text(subtitle)
                .font(.subheadline)
                .foregroundStyle(.secondary)
        }
    }
}

struct InfoPill: View {
    let title: String
    let value: String

    var body: some View {
        VStack(alignment: .leading, spacing: 6) {
            Text(title)
                .font(.caption)
                .foregroundStyle(.secondary)
            Text(value)
                .font(.system(size: 20, weight: .semibold))
        }
        .frame(maxWidth: .infinity, alignment: .leading)
        .padding(14)
        .background(Color.white.opacity(0.72), in: RoundedRectangle(cornerRadius: 18, style: .continuous))
    }
}

struct FortuneBadge: View {
    @EnvironmentObject private var store: FortuneStore
    let score: Int

    var body: some View {
        VStack(spacing: 4) {
            Text("\(score)")
                .font(.system(size: 34, weight: .bold))
            Text("气运值")
                .font(.caption)
                .foregroundStyle(.secondary)
        }
        .frame(width: 92, height: 92)
        .background(store.currentSkin.soft, in: RoundedRectangle(cornerRadius: 22, style: .continuous))
    }
}

struct CalendarCellView: View {
    @EnvironmentObject private var store: FortuneStore
    let cell: CalendarDayCell

    var body: some View {
        VStack(spacing: 6) {
            HStack {
                Spacer()
                if let level = cell.level {
                    Circle()
                        .fill(level.color)
                        .frame(width: 8, height: 8)
                }
            }

            Spacer(minLength: 0)

            Text(cell.label)
                .font(.system(size: 18, weight: .semibold))
                .foregroundStyle(cell.date == nil ? .clear : .primary)

            if let level = cell.level {
                Text(level.title == "高势" ? "吉" : level.title == "平稳" ? "平" : "收")
                    .font(.caption2)
                    .foregroundStyle(.secondary)
            } else {
                Text(" ")
                    .font(.caption2)
                    .foregroundStyle(.clear)
            }
        }
        .frame(maxWidth: .infinity, minHeight: 78)
        .padding(8)
        .background(background)
        .overlay(
            RoundedRectangle(cornerRadius: 18, style: .continuous)
                .stroke(cell.isSelected ? store.currentSkin.primary.opacity(0.45) : Color.clear, lineWidth: 2)
        )
    }

    private var background: some ShapeStyle {
        if cell.date == nil {
            return AnyShapeStyle(Color.clear)
        }
        if cell.isSelected {
            return AnyShapeStyle(
                LinearGradient(colors: [store.currentSkin.primary.opacity(0.16), Color.white.opacity(0.88)], startPoint: .top, endPoint: .bottom)
            )
        }
        return AnyShapeStyle(Color.white.opacity(cell.isToday ? 0.94 : 0.72))
    }
}

extension View {
    @ViewBuilder
    func iosLargeTitle() -> some View {
        #if os(iOS)
        self.navigationBarTitleDisplayMode(.inline)
        #else
        self
        #endif
    }

    @ViewBuilder
    func hideTopNavigationBar() -> some View {
        #if os(iOS)
        self.toolbar(.hidden, for: .navigationBar)
        #else
        self
        #endif
    }
}
