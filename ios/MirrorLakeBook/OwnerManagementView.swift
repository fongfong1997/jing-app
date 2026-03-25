import CoreLocation
import SwiftUI

struct OwnerManagementView: View {
    @EnvironmentObject private var store: FortuneStore
    @State private var editingProfile: OwnerProfile?

    var body: some View {
        AppShell {
            GlassCard {
                SectionHeader(title: "命主管理", subtitle: "在这里切换、编辑或新增命主资料。切换后命盘会自动重排。")

                VStack(spacing: 12) {
                    ForEach(store.ownerProfiles) { profile in
                        ownerRow(profile)
                    }
                }

                Button {
                    editingProfile = OwnerProfile(
                        name: "",
                        gender: "女",
                        city: "",
                        birthdate: Self.dateFormatter.string(from: Date()),
                        birthtime: "",
                        focus: "总体人生"
                    )
                } label: {
                    Label("新增命主", systemImage: "plus")
                        .frame(maxWidth: .infinity)
                }
                .buttonStyle(.borderedProminent)
            }
        }
        .navigationTitle("命主管理")
        .iosLargeTitle()
        .sheet(item: $editingProfile) { profile in
            OwnerEditorView(profile: profile) { updated in
                store.saveOwnerProfile(updated)
            }
        }
    }

    @ViewBuilder
    private func ownerRow(_ profile: OwnerProfile) -> some View {
        VStack(alignment: .leading, spacing: 10) {
            HStack(alignment: .top, spacing: 12) {
                Circle()
                    .fill((profile.id == store.owner.id ? store.currentSkin.primary : Color.gray).opacity(0.14))
                    .frame(width: 46, height: 46)
                    .overlay(
                        Text(String(profile.name.prefix(1)).uppercased())
                            .font(.headline.weight(.semibold))
                            .foregroundStyle(profile.id == store.owner.id ? store.currentSkin.primary : .secondary)
                    )

                VStack(alignment: .leading, spacing: 4) {
                    HStack(spacing: 8) {
                        Text(profile.name.isEmpty ? "未命名命主" : profile.name)
                            .font(.headline)
                        if profile.id == store.owner.id {
                            Text("当前")
                                .font(.caption.weight(.semibold))
                                .padding(.horizontal, 8)
                                .padding(.vertical, 4)
                                .background(store.currentSkin.soft, in: Capsule())
                        }
                    }
                    Text("\(profile.gender) · \(profile.birthdate) · \(profile.birthtime)")
                        .font(.subheadline)
                        .foregroundStyle(.secondary)
                    Text(profile.city.isEmpty ? "未填写出生地" : profile.city)
                        .font(.subheadline)
                        .foregroundStyle(.secondary)
                }

                Spacer()
            }

            HStack(spacing: 10) {
                Button(profile.id == store.owner.id ? "当前命主" : "切换到此人") {
                    store.selectOwner(id: profile.id)
                }
                .buttonStyle(.bordered)
                .disabled(profile.id == store.owner.id)

                Button("编辑") {
                    editingProfile = profile
                }
                .buttonStyle(.bordered)

                if store.ownerProfiles.count > 1 {
                    Button("删除", role: .destructive) {
                        store.deleteOwnerProfile(id: profile.id)
                    }
                    .buttonStyle(.bordered)
                }
            }
        }
        .frame(maxWidth: .infinity, alignment: .leading)
        .padding(14)
        .background(Color.white.opacity(0.74), in: RoundedRectangle(cornerRadius: 18, style: .continuous))
    }

    private static let dateFormatter: DateFormatter = {
        let formatter = DateFormatter()
        formatter.calendar = Calendar(identifier: .gregorian)
        formatter.locale = Locale(identifier: "zh_CN")
        formatter.dateFormat = "yyyy-MM-dd"
        return formatter
    }()
}

private struct OwnerEditorView: View {
    @Environment(\.dismiss) private var dismiss
    @EnvironmentObject private var store: FortuneStore

    @State private var name: String
    @State private var gender: String
    @State private var birthDateTime: Date
    @State private var selectedProvince: String
    @State private var selectedCityName: String
    @State private var selectedDistrict: String
    @State private var resolvedLatitude: Double?
    @State private var resolvedLongitude: Double?
    @State private var isResolvingLocation = false
    @State private var locationError: String?
    @State private var showingBirthPicker = false

    let profileID: UUID
    let isCreating: Bool
    let onSave: (OwnerProfile) -> Void

    private var normalizedName: String {
        let trimmed = name.trimmingCharacters(in: .whitespacesAndNewlines)
        return trimmed.isEmpty ? "未命名命主" : trimmed
    }

    private var provinces: [ChinaRegionNode] {
        ChinaRegionCatalog.shared
    }

    private var cities: [ChinaRegionNode] {
        ChinaRegionLookup.cities(in: selectedProvince)
    }

    private var districts: [ChinaRegionNode] {
        ChinaRegionLookup.districts(in: selectedProvince, cityName: selectedCityName)
    }

    private var selectedRegionDisplay: String {
        ChinaRegionLookup.displayName(province: selectedProvince, city: selectedCityName, district: selectedDistrict)
    }

    private var formattedCoordinateText: String {
        guard let latitude = resolvedLatitude, let longitude = resolvedLongitude else { return "正在计算…" }
        return String(format: "纬度 %.6f · 经度 %.6f", latitude, longitude)
    }

    private var isSaveDisabled: Bool {
        selectedRegionDisplay.isEmpty || resolvedLatitude == nil || resolvedLongitude == nil || isResolvingLocation
    }

    init(profile: OwnerProfile, onSave: @escaping (OwnerProfile) -> Void) {
        let selection = ChinaRegionLookup.defaultSelection(
            provinceName: profile.province,
            cityName: profile.cityName,
            districtName: profile.district,
            fullText: profile.city
        )
        self.profileID = profile.id
        self.isCreating = profile.name.isEmpty && profile.city.isEmpty && profile.birthtime.isEmpty
        self.onSave = onSave
        _name = State(initialValue: profile.name)
        _gender = State(initialValue: profile.gender)
        _birthDateTime = State(initialValue: Self.makeBirthDateTime(date: profile.birthdate, time: profile.birthtime))
        _selectedProvince = State(initialValue: selection?.province.name ?? "")
        _selectedCityName = State(initialValue: selection?.city.name ?? "")
        _selectedDistrict = State(initialValue: selection?.district.name ?? "")
        _resolvedLatitude = State(initialValue: profile.latitude)
        _resolvedLongitude = State(initialValue: profile.longitude)
    }

    var body: some View {
        NavigationStack {
            AppShell {
                GlassCard {
                    SectionHeader(
                        title: isCreating ? "新增命主" : "编辑命主",
                        subtitle: "建议优先填写准确到分钟的出生时间，命盘会按真太阳时自动重排。"
                    )

                    VStack(spacing: 12) {
                        editorField(title: "姓名") {
                            TextField("请输入姓名", text: $name)
                        }

                        VStack(alignment: .leading, spacing: 8) {
                            Text("性别")
                                .font(.subheadline.weight(.medium))
                                .foregroundStyle(.secondary)

                            Picker("性别", selection: $gender) {
                                Text("女").tag("女")
                                Text("男").tag("男")
                            }
                            .pickerStyle(.segmented)
                        }
                    }
                }

                GlassCard {
                    Text("出生信息")
                        .font(.title3.weight(.semibold))

                    VStack(spacing: 12) {
                        Button {
                            showingBirthPicker = true
                        } label: {
                            HStack {
                                VStack(alignment: .leading, spacing: 6) {
                                    Text("出生年月日时分")
                                        .font(.subheadline.weight(.medium))
                                        .foregroundStyle(.secondary)
                                    Text(Self.dateTimeFormatter.string(from: birthDateTime))
                                        .font(.body.weight(.semibold))
                                        .foregroundStyle(.primary)
                                }
                                Spacer()
                                Image(systemName: "calendar.badge.clock")
                                    .font(.title3)
                                    .foregroundStyle(store.currentSkin.primary)
                            }
                            .padding(.horizontal, 14)
                            .padding(.vertical, 14)
                            .frame(maxWidth: .infinity, alignment: .leading)
                            .background(Color.white.opacity(0.75), in: RoundedRectangle(cornerRadius: 16, style: .continuous))
                        }
                        .buttonStyle(.plain)

                        Text("点开后分别选择日期与时间，保存时会自动合并成中文时间录入口径。")
                            .font(.footnote)
                            .foregroundStyle(.secondary)
                    }
                }

                GlassCard {
                    Text("出生地")
                        .font(.title3.weight(.semibold))

                    VStack(spacing: 12) {
                        regionPicker(title: "省", selection: $selectedProvince, values: provinces.map(\.name))

                        regionPicker(title: "市", selection: $selectedCityName, values: cities.map(\.name))

                        regionPicker(title: "区 / 县", selection: $selectedDistrict, values: districts.map(\.name))

                        VStack(alignment: .leading, spacing: 8) {
                            Text("自动经纬度")
                                .font(.subheadline.weight(.medium))
                                .foregroundStyle(.secondary)

                            HStack {
                                VStack(alignment: .leading, spacing: 6) {
                                    Text(selectedRegionDisplay.isEmpty ? "请选择省市区" : selectedRegionDisplay)
                                        .font(.body.weight(.medium))
                                    if isResolvingLocation {
                                        Text("正在匹配坐标…")
                                            .font(.footnote)
                                            .foregroundStyle(.secondary)
                                    } else if let locationError {
                                        Text(locationError)
                                            .font(.footnote)
                                            .foregroundStyle(.red)
                                    } else {
                                        Text(formattedCoordinateText)
                                            .font(.footnote)
                                            .foregroundStyle(.secondary)
                                    }
                                }
                                Spacer()
                            }
                            .padding(.horizontal, 14)
                            .padding(.vertical, 12)
                            .background(Color.white.opacity(0.75), in: RoundedRectangle(cornerRadius: 16, style: .continuous))
                        }

                        Text("出生地只支持中国省 / 市 / 区选择。系统会自动匹配经纬度并用于真太阳时换算，经纬度仅展示不可编辑。")
                            .font(.footnote)
                            .foregroundStyle(.secondary)
                    }
                }

                GlassCard {
                    Button("保存命主") {
                        onSave(
                            OwnerProfile(
                                id: profileID,
                                name: normalizedName,
                                gender: gender,
                                city: selectedRegionDisplay,
                                province: selectedProvince,
                                cityName: selectedCityName,
                                district: selectedDistrict,
                                latitude: resolvedLatitude,
                                longitude: resolvedLongitude,
                                birthdate: Self.dateFormatter.string(from: birthDateTime),
                                birthtime: Self.timeFormatter.string(from: birthDateTime),
                                focus: "overall"
                            )
                        )
                        dismiss()
                    }
                    .buttonStyle(.borderedProminent)
                    .frame(maxWidth: .infinity)
                    .disabled(isSaveDisabled)
                }
            }
            .navigationTitle("编辑命主")
            .toolbar {
                ToolbarItem(placement: .cancellationAction) {
                    Button("取消") { dismiss() }
                }
            }
        }
        .sheet(isPresented: $showingBirthPicker) {
            BirthDateTimePickerSheet(dateTime: $birthDateTime)
        }
        .onChange(of: selectedProvince) {
            syncSelectionAfterProvinceChange()
        }
        .onChange(of: selectedCityName) {
            syncSelectionAfterCityChange()
        }
        .task(id: selectedRegionDisplay) {
            await resolveCoordinates()
        }
    }

    @ViewBuilder
    private func editorField<Content: View>(title: String, @ViewBuilder content: () -> Content) -> some View {
        VStack(alignment: .leading, spacing: 8) {
            Text(title)
                .font(.subheadline.weight(.medium))
                .foregroundStyle(.secondary)

            content()
                .textFieldStyle(.plain)
                .padding(.horizontal, 14)
                .padding(.vertical, 12)
                .frame(maxWidth: .infinity, alignment: .leading)
                .background(Color.white.opacity(0.75), in: RoundedRectangle(cornerRadius: 16, style: .continuous))
        }
    }

    @ViewBuilder
    private func regionPicker(title: String, selection: Binding<String>, values: [String]) -> some View {
        VStack(alignment: .leading, spacing: 8) {
            Text(title)
                .font(.subheadline.weight(.medium))
                .foregroundStyle(.secondary)

            Picker(title, selection: selection) {
                ForEach(values, id: \.self) { value in
                    Text(value).tag(value)
                }
            }
            .pickerStyle(.menu)
            .frame(maxWidth: .infinity, alignment: .leading)
            .padding(.horizontal, 14)
            .padding(.vertical, 12)
            .background(Color.white.opacity(0.75), in: RoundedRectangle(cornerRadius: 16, style: .continuous))
        }
    }

    private func syncSelectionAfterProvinceChange() {
        let currentCities = ChinaRegionLookup.cities(in: selectedProvince)
        if !currentCities.contains(where: { $0.name == selectedCityName }) {
            selectedCityName = currentCities.first?.name ?? ""
        }
        syncSelectionAfterCityChange()
    }

    private func syncSelectionAfterCityChange() {
        let currentDistricts = ChinaRegionLookup.districts(in: selectedProvince, cityName: selectedCityName)
        if !currentDistricts.contains(where: { $0.name == selectedDistrict }) {
            selectedDistrict = currentDistricts.first?.name ?? ""
        }
    }

    @MainActor
    private func resolveCoordinates() async {
        guard !selectedRegionDisplay.isEmpty else {
            resolvedLatitude = nil
            resolvedLongitude = nil
            locationError = "请选择完整的省市区"
            return
        }

        isResolvingLocation = true
        resolvedLatitude = nil
        resolvedLongitude = nil
        locationError = nil

        do {
            let geocoder = CLGeocoder()
            let placemarks = try await geocoder.geocodeAddressString(selectedRegionDisplay)
            if let location = placemarks.first?.location?.coordinate {
                resolvedLatitude = location.latitude
                resolvedLongitude = location.longitude
                locationError = nil
            } else {
                resolvedLatitude = nil
                resolvedLongitude = nil
                locationError = "未能匹配到该地区坐标"
            }
        } catch {
            resolvedLatitude = nil
            resolvedLongitude = nil
            locationError = "地区坐标解析失败，请更换更精确的区县"
        }

        isResolvingLocation = false
    }

    private static let dateFormatter: DateFormatter = {
        let formatter = DateFormatter()
        formatter.calendar = Calendar(identifier: .gregorian)
        formatter.locale = Locale(identifier: "zh_CN")
        formatter.dateFormat = "yyyy-MM-dd"
        return formatter
    }()

    private static let timeFormatter: DateFormatter = {
        let formatter = DateFormatter()
        formatter.calendar = Calendar(identifier: .gregorian)
        formatter.locale = Locale(identifier: "zh_CN")
        formatter.dateFormat = "HH:mm"
        return formatter
    }()

    static let dateTimeFormatter: DateFormatter = {
        let formatter = DateFormatter()
        formatter.calendar = Calendar(identifier: .gregorian)
        formatter.locale = Locale(identifier: "zh_CN")
        formatter.dateFormat = "yyyy年M月d日 HH:mm"
        return formatter
    }()

    private static func makeBirthDateTime(date: String, time: String) -> Date {
        let normalizedTime = normalizeTimeString(time)
        let formatter = DateFormatter()
        formatter.calendar = Calendar(identifier: .gregorian)
        formatter.locale = Locale(identifier: "zh_CN")
        formatter.dateFormat = "yyyy-MM-dd HH:mm"
        if let value = formatter.date(from: "\(date) \(normalizedTime)") {
            return value
        }
        return Date()
    }

    private static func normalizeTimeString(_ value: String) -> String {
        let trimmed = value.trimmingCharacters(in: .whitespacesAndNewlines)
        if trimmed.range(of: #"^\d{1,2}:\d{2}"#, options: .regularExpression) != nil {
            return String(trimmed.prefix(5))
        }
        let shichenMap: [String: String] = [
            "子时": "23:30",
            "丑时": "01:30",
            "寅时": "03:30",
            "卯时": "05:30",
            "辰时": "07:30",
            "巳时": "09:30",
            "午时": "11:30",
            "未时": "13:30",
            "申时": "15:30",
            "酉时": "17:30",
            "戌时": "19:30",
            "亥时": "21:30",
            "早子": "00:30",
            "晚子": "23:30"
        ]
        return shichenMap[trimmed] ?? "12:00"
    }
}

private struct BirthDateTimePickerSheet: View {
    @Environment(\.dismiss) private var dismiss
    @Binding var dateTime: Date

    var body: some View {
        NavigationStack {
            AppShell {
                GlassCard {
                    SectionHeader(title: "出生年月日时分", subtitle: "先选日期，再选时间。这里会直接回写到命主资料里。")

                    VStack(alignment: .leading, spacing: 14) {
                        Text("日期")
                            .font(.subheadline.weight(.medium))
                            .foregroundStyle(.secondary)

                        DatePicker(
                            "出生日期",
                            selection: $dateTime,
                            displayedComponents: [.date]
                        )
                        .environment(\.locale, Locale(identifier: "zh_CN"))
                        .datePickerStyle(.graphical)
                        .labelsHidden()

                        Divider()

                        Text("时间")
                            .font(.subheadline.weight(.medium))
                            .foregroundStyle(.secondary)

                        DatePicker(
                            "出生时间",
                            selection: $dateTime,
                            displayedComponents: [.hourAndMinute]
                        )
                        .environment(\.locale, Locale(identifier: "zh_CN"))
                        .datePickerStyle(.compact)
                        .labelsHidden()
                        .frame(maxWidth: .infinity, alignment: .leading)
                        .padding(.horizontal, 14)
                        .padding(.vertical, 12)
                        .background(Color.white.opacity(0.75), in: RoundedRectangle(cornerRadius: 16, style: .continuous))

                        Text(OwnerEditorView.dateTimeFormatter.string(from: dateTime))
                            .font(.footnote)
                            .foregroundStyle(.secondary)
                    }
                }
            }
            .navigationTitle("出生时间")
            .toolbar {
                ToolbarItem(placement: .confirmationAction) {
                    Button("完成") { dismiss() }
                }
            }
        }
    }
}
