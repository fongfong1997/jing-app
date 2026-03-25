import SwiftUI

struct ProfileView: View {
    @EnvironmentObject private var store: FortuneStore

    var body: some View {
        AppShell {
            GlassCard {
                HStack(alignment: .top, spacing: 14) {
                    Circle()
                        .fill(store.currentSkin.soft)
                        .frame(width: 68, height: 68)
                        .overlay(
                            Text(String(store.owner.name.prefix(1)))
                                .font(.title2.weight(.semibold))
                                .foregroundStyle(store.currentSkin.primary)
                        )

                    VStack(alignment: .leading, spacing: 6) {
                        Text(store.owner.name)
                            .font(.title3.weight(.semibold))
                        Text("\(store.owner.gender) · \(store.owner.city)")
                            .font(.subheadline)
                            .foregroundStyle(.secondary)
                        Text("当前命主已联动吉历、时势、命格与解惑。")
                            .font(.subheadline)
                            .foregroundStyle(.secondary)
                    }

                    Spacer()

                    Label(store.premiumEnabled ? "高级版" : "基础版", systemImage: store.premiumEnabled ? "sparkles" : "circle")
                        .font(.caption.weight(.semibold))
                        .padding(.horizontal, 10)
                        .padding(.vertical, 8)
                        .background((store.premiumEnabled ? Color.green : Color.gray).opacity(0.12), in: Capsule())
                }
            }

            GlassCard {
                SectionHeader(title: "命主管理", subtitle: "支持新增、切换和编辑生日、出生时间、出生地。")

                VStack(spacing: 12) {
                    ForEach(store.ownerProfiles) { profile in
                        HStack {
                            VStack(alignment: .leading, spacing: 4) {
                                HStack(spacing: 8) {
                                    Text(profile.name)
                                        .font(.headline)
                                    if profile.id == store.owner.id {
                                        Text("当前")
                                            .font(.caption.weight(.semibold))
                                            .padding(.horizontal, 8)
                                            .padding(.vertical, 4)
                                            .background(store.currentSkin.soft, in: Capsule())
                                    }
                                }
                                Text("\(profile.birthdate) · \(profile.birthtime) · \(profile.city)")
                                    .font(.subheadline)
                                    .foregroundStyle(.secondary)
                            }
                            Spacer()
                        }
                        .frame(maxWidth: .infinity, alignment: .leading)
                        .padding(12)
                        .background(Color.white.opacity(0.7), in: RoundedRectangle(cornerRadius: 16, style: .continuous))
                    }

                    NavigationLink("进入命主管理") {
                        OwnerManagementView()
                    }
                    .buttonStyle(.borderedProminent)
                }
            }

            GlassCard {
                SectionHeader(title: "皮肤", subtitle: "支持自动跟随喜用神，或手动指定金木水火土皮肤。")

                Picker("皮肤模式", selection: Binding(
                    get: { store.skinMode },
                    set: { store.setSkinMode($0) }
                )) {
                    ForEach(SkinMode.allCases) { mode in
                        Text(mode.title).tag(mode)
                    }
                }
                .pickerStyle(.segmented)

                if store.skinMode == .automatic {
                    VStack(alignment: .leading, spacing: 8) {
                        Text("当前自动皮肤")
                            .font(.subheadline.weight(.medium))
                            .foregroundStyle(.secondary)
                        HStack(spacing: 10) {
                            Circle()
                                .fill(store.autoSkin.primary)
                                .frame(width: 12, height: 12)
                            Text("按命主喜用神自动切换为 \(store.autoSkin.title) 系")
                                .font(.body.weight(.medium))
                        }
                        Text(store.chartUsefulGodProfile?.summary ?? "系统会优先读取命主喜用神，并自动切换到对应五行皮肤。")
                            .font(.footnote)
                            .foregroundStyle(.secondary)
                    }
                    .frame(maxWidth: .infinity, alignment: .leading)
                    .padding(14)
                    .background(Color.white.opacity(0.7), in: RoundedRectangle(cornerRadius: 16, style: .continuous))
                } else {
                    VStack(alignment: .leading, spacing: 10) {
                        Text("自定义皮肤")
                            .font(.subheadline.weight(.medium))
                            .foregroundStyle(.secondary)

                        LazyVGrid(columns: Array(repeating: GridItem(.flexible(), spacing: 10), count: 3), spacing: 10) {
                            ForEach(WuxingSkin.allCases) { skin in
                                Button {
                                    store.setCustomSkin(skin)
                                } label: {
                                    HStack(spacing: 8) {
                                        Circle()
                                            .fill(skin.primary)
                                            .frame(width: 12, height: 12)
                                        Text(skin.title)
                                            .font(.subheadline.weight(.semibold))
                                    }
                                    .frame(maxWidth: .infinity)
                                    .padding(.vertical, 12)
                                    .background(
                                        (store.customSkin == skin ? skin.soft : Color.white.opacity(0.72)),
                                        in: RoundedRectangle(cornerRadius: 16, style: .continuous)
                                    )
                                    .overlay(
                                        RoundedRectangle(cornerRadius: 16, style: .continuous)
                                            .stroke(store.customSkin == skin ? skin.primary.opacity(0.55) : Color.clear, lineWidth: 1.5)
                                    )
                                }
                                .buttonStyle(.plain)
                            }
                        }
                    }
                }
            }

            GlassCard {
                SectionHeader(title: "常用入口", subtitle: "把常用功能收在这里，便于切换和继续解读。")
                VStack(spacing: 12) {
                    NavigationLink("进入解惑") {
                        LifeAgentView()
                    }
                    .buttonStyle(.borderedProminent)
                    NavigationLink("管理命主资料") {
                        OwnerManagementView()
                    }
                    .buttonStyle(.bordered)
                    Button("联系客服") {}
                        .buttonStyle(.bordered)
                }
            }
        }
        .hideTopNavigationBar()
    }
}
