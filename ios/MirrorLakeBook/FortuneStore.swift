import Foundation
import SwiftUI

enum MarketFilter: String, CaseIterable, Identifiable {
    case overall
    case career
    case wealth
    case love
    case travel

    var id: String { rawValue }

    var title: String {
        switch self {
        case .overall: return "综合"
        case .career: return "事业"
        case .wealth: return "财势"
        case .love: return "情感"
        case .travel: return "出行"
        }
    }
}

enum DayLevel: String {
    case rise
    case steady
    case low

    var color: Color {
        switch self {
        case .rise: return Color.green
        case .steady: return Color.orange
        case .low: return Color.red
        }
    }

    var title: String {
        switch self {
        case .rise: return "高势"
        case .steady: return "平稳"
        case .low: return "收势"
        }
    }
}

enum SkinMode: String, CaseIterable, Identifiable, Codable {
    case automatic
    case custom

    var id: String { rawValue }

    var title: String {
        switch self {
        case .automatic: return "自动"
        case .custom: return "自定义"
        }
    }
}

enum WuxingSkin: String, CaseIterable, Identifiable, Codable {
    case metal = "金"
    case wood = "木"
    case water = "水"
    case fire = "火"
    case earth = "土"

    var id: String { rawValue }
    var title: String { rawValue }

    var primary: Color {
        switch self {
        case .metal:
            return Color(red: 0.74, green: 0.63, blue: 0.38)
        case .wood:
            return Color(red: 0.25, green: 0.66, blue: 0.40)
        case .water:
            return Color(red: 0.18, green: 0.50, blue: 0.88)
        case .fire:
            return Color(red: 0.86, green: 0.30, blue: 0.25)
        case .earth:
            return Color(red: 0.64, green: 0.46, blue: 0.28)
        }
    }

    var soft: Color {
        primary.opacity(0.12)
    }

    var boardBackground: [Color] {
        switch self {
        case .metal:
            return [
                Color(red: 0.98, green: 0.97, blue: 0.93),
                Color(red: 0.95, green: 0.93, blue: 0.88)
            ]
        case .wood:
            return [
                Color(red: 0.95, green: 0.99, blue: 0.95),
                Color(red: 0.91, green: 0.96, blue: 0.91)
            ]
        case .water:
            return [
                Color(red: 0.94, green: 0.96, blue: 1.0),
                Color(red: 0.95, green: 0.95, blue: 0.97)
            ]
        case .fire:
            return [
                Color(red: 1.0, green: 0.95, blue: 0.94),
                Color(red: 0.98, green: 0.93, blue: 0.91)
            ]
        case .earth:
            return [
                Color(red: 0.98, green: 0.96, blue: 0.92),
                Color(red: 0.95, green: 0.92, blue: 0.88)
            ]
        }
    }

    static func from(elementName: String?) -> WuxingSkin? {
        guard let elementName else { return nil }
        switch elementName {
        case let value where value.contains("金"):
            return .metal
        case let value where value.contains("木"):
            return .wood
        case let value where value.contains("水"):
            return .water
        case let value where value.contains("火"):
            return .fire
        case let value where value.contains("土"):
            return .earth
        default:
            return nil
        }
    }
}

struct OwnerProfile: Codable, Identifiable, Equatable {
    let id: UUID
    var name: String
    var gender: String
    var city: String
    var province: String?
    var cityName: String?
    var district: String?
    var latitude: Double?
    var longitude: Double?
    var birthdate: String
    var birthtime: String
    var focus: String

    init(
        id: UUID = UUID(),
        name: String,
        gender: String,
        city: String,
        province: String? = nil,
        cityName: String? = nil,
        district: String? = nil,
        latitude: Double? = nil,
        longitude: Double? = nil,
        birthdate: String,
        birthtime: String,
        focus: String
    ) {
        self.id = id
        self.name = name
        self.gender = gender
        self.city = city
        self.province = province
        self.cityName = cityName
        self.district = district
        self.latitude = latitude
        self.longitude = longitude
        self.birthdate = birthdate
        self.birthtime = birthtime
        self.focus = focus
    }

    static let sample = OwnerProfile(
        name: "Mo",
        gender: "女",
        city: "浙江省杭州市西湖区",
        province: "浙江省",
        cityName: "杭州市",
        district: "西湖区",
        latitude: 30.2741,
        longitude: 120.1551,
        birthdate: "1997-08-04",
        birthtime: "17:07",
        focus: "总体人生"
    )
}

struct DayFortune: Identifiable {
    let id: String
    let date: Date
    let score: Int
    let title: String
    let copy: String
    let quote: String
    let level: DayLevel
    let good: [String]
    let bad: [String]

    var shortLabel: String {
        switch level {
        case .rise: return "吉"
        case .steady: return "平"
        case .low: return "收"
        }
    }
}

struct PersonalFortune {
    let score: Int
    let headline: String
    let summary: String
    let luckyColor: String
    let luckyDirection: String
    let luckyTime: String
    let favorable: [String]
}

struct AlmanacInfo {
    let lunarLabel: String
    let ganzhi: String
    let dayType: String
    let chong: String
    let sha: String
    let yi: [String]
    let ji: [String]
    let pengZu: String
    let gods: [String]
}

struct MonthSummary {
    let averageScore: Int
    let bestDays: [String]
    let cautionDays: [String]
    let theme: String
}

struct CalendarDayCell: Identifiable {
    let id: String
    let date: Date?
    let label: String
    let score: Int?
    let level: DayLevel?
    let isToday: Bool
    let isSelected: Bool
}

struct FlowSummaryCard: Identifiable {
    let id = UUID()
    let title: String
    let subtitle: String
    let value: String
    let note: String
}

struct FlowHourItem: Identifiable {
    let id = UUID()
    let label: String
    let range: String
    let level: String
    let score: Int
    let note: String
    let isSelected: Bool
}

struct Pillar: Identifiable {
    let id = UUID()
    let title: String
    let stemBranch: String
    let tenGod: String
    let hidden: String
}

struct ElementShare: Identifiable {
    let id = UUID()
    let label: String
    let value: Int
    let color: Color
}

struct InsightCard: Identifiable {
    let id = UUID()
    let title: String
    let value: String
    let description: String
}

struct StageLine: Identifiable {
    let id = UUID()
    let title: String
    let summary: String
}

struct ShenShaItem: Identifiable {
    let id = UUID()
    let name: String
    let matchedPillars: [String]
    let note: String
}

struct RecordItem: Identifiable {
    let id = UUID()
    let title: String
    let date: String
    let tags: [String]
    let summary: String
}

struct APIUser: Codable {
    let id: Int
    let nickname: String
    let city: String
    let premium: Bool
    let premiumUntil: String
    let openidMasked: String
}

struct APIConfigPayload: Codable {
    let subscribeTemplates: SubscribeTemplates
    let payEnabled: Bool
    let aiEnabled: Bool

    struct SubscribeTemplates: Codable {
        let daily: String
        let premium: String
    }
}

struct APIConfigResponse: Codable {
    let ok: Bool
    let config: APIConfigPayload
}

struct AuthResponse: Codable {
    let ok: Bool
    let token: String
    let user: APIUser
}

struct CurrentUserResponse: Codable {
    let ok: Bool
    let user: APIUser
}

struct AlmanacResponse: Codable {
    let ok: Bool
    let data: RemoteAlmanac
}

struct RemoteAlmanac: Codable {
    let date: String
    let solar: String
    let lunarLabel: String
    let ganzhi: String
    let zodiac: String
    let yi: [String]
    let ji: [String]
    let chong: String
    let sha: String
    let xiu: String
    let gods: RemoteGods
    let pengZu: String
    let dayType: String

    struct RemoteGods: Codable {
        let xi: String
        let fu: String
        let cai: String
    }
}

struct RecordsResponse: Codable {
    let ok: Bool
    let records: [RemoteRecord]
}

struct RemoteRecord: Codable {
    let id: Int
    let focus: String
    let question: String
    let selectedDate: String?
    let headline: String
    let overview: String
    let createdAt: String

    enum CodingKeys: String, CodingKey {
        case id
        case focus
        case question
        case selectedDate = "selected_date"
        case headline
        case overview
        case createdAt = "created_at"
    }
}

struct AgentMetaResponse: Codable {
    let ok: Bool
    let data: AgentMeta
}

struct AgentMeta: Codable {
    let sources: [AgentSource]
    let methodologyChecklist: [String]
    let platformComparisonNotes: [String]
}

struct AgentSource: Codable, Identifiable {
    let id: String
    let title: String
    let status: String
    let role: String
    let note: String
}

struct AgentReadingResponse: Codable {
    let ok: Bool
    let data: AgentReading
    let meta: AgentReadingMeta
}

struct AgentReading: Codable {
    let headline: String
    let overview: String
    let chartFocus: String
    let methodNotes: [String]
    let sourceNotes: [String]
    let platformComparison: [String]
    let calendarHints: [AgentCalendarHint]
    let actions: [String]
    let usefulGodProfile: UsefulGodProfile
    let disclaimer: String
}

struct AgentReadingMeta: Codable {
    let source: String
    let model: String
    let chart: BaziChartPayload
    let sources: [AgentSource]
    let methodologyChecklist: [String]
    let platformComparisonNotes: [String]
}

struct UsefulGodResponse: Codable {
    let ok: Bool
    let data: UsefulGodProfile
}

struct UsefulGodProfile: Codable {
    let basis: String
    let sourceTitle: String
    let summary: String
    let favorable: [UsefulGodItem]
    let unfavorable: [UsefulGodItem]
    let advice: [String]
    let caution: [String]
}

struct UsefulGodItem: Codable, Identifiable {
    let id: UUID
    let name: String
    let role: String
    let reason: String

    init(id: UUID = UUID(), name: String, role: String, reason: String) {
        self.id = id
        self.name = name
        self.role = role
        self.reason = reason
    }

    enum CodingKeys: String, CodingKey {
        case name
        case role
        case reason
    }

    init(from decoder: any Decoder) throws {
        let container = try decoder.container(keyedBy: CodingKeys.self)
        self.id = UUID()
        self.name = try container.decode(String.self, forKey: .name)
        self.role = try container.decode(String.self, forKey: .role)
        self.reason = try container.decode(String.self, forKey: .reason)
    }
}

struct AgentCalendarHint: Codable, Identifiable {
    let id: UUID
    let dateLabel: String
    let level: String
    let note: String

    init(id: UUID = UUID(), dateLabel: String, level: String, note: String) {
        self.id = id
        self.dateLabel = dateLabel
        self.level = level
        self.note = note
    }

    enum CodingKeys: String, CodingKey {
        case dateLabel
        case level
        case note
    }

    init(from decoder: any Decoder) throws {
        let container = try decoder.container(keyedBy: CodingKeys.self)
        self.id = UUID()
        self.dateLabel = try container.decode(String.self, forKey: .dateLabel)
        self.level = try container.decode(String.self, forKey: .level)
        self.note = try container.decode(String.self, forKey: .note)
    }
}

struct BaziChartResponse: Codable {
    let ok: Bool
    let data: BaziChartPayload
}

struct BaziChartPayload: Codable {
    let input: BaziChartInput
    let analysis: BaziChartAnalysis
    let pillars: BaziChartPillars
    let lunar: BaziChartLunar
    let boundary: BaziChartBoundary
    let yun: BaziChartYun
    let notes: [String]
}

struct BaziChartInput: Codable {
    let birthdate: String
    let birthtime: String
    let city: String
    let timePrecision: String
}

struct BaziChartAnalysis: Codable {
    let basis: String
    let location: BaziChartLocation
    let trueSolarTime: String
    let corrections: BaziChartCorrections
    let rules: BaziChartRules
}

struct BaziChartLocation: Codable {
    let displayName: String
    let latitude: Double
    let longitude: Double
    let timezone: String
    let utcOffsetMinutes: Int
    let daylightSavingMinutes: Int
    let isInDST: Bool
}

private struct ElementScore {
    var stem: Double = 0
    var hidden: Double = 0

    var total: Double { stem + hidden }
}

struct BaziChartRules: Codable {
    let ziHourMode: String
    let yearBoundaryMode: String
    let monthBoundaryMode: String
    let yunCalculationMode: String
    let gender: Int
}

struct BaziChartCorrections: Codable {
    let longitudeCorrectionMinutes: Double
    let equationOfTimeMinutes: Double
}

struct BaziPillarPayload: Codable {
    let title: String
    let value: String
    let gan: String
    let zhi: String
    let tenGodGan: String
    let tenGodZhi: [String]
    let hiddenGan: [String]
    let naYin: String
    let wuXing: String
    let xun: String
    let xunKong: String
}

struct BaziChartPillars: Codable {
    let year: BaziPillarPayload
    let month: BaziPillarPayload
    let day: BaziPillarPayload
    let time: BaziPillarPayload
}

struct BaziChartLunar: Codable {
    let solar: String
    let lunarDate: String
    let zodiac: String
    let baZi: String
    let naYin: [String]
    let xunKong: BaziChartXunKong
}

struct BaziChartXunKong: Codable {
    let year: String
    let month: String
    let day: String
    let time: String
}

struct BaziBoundaryPoint: Codable {
    let name: String
    let at: String
}

struct BaziChartBoundary: Codable {
    let currentJie: String
    let nextJie: BaziBoundaryPoint?
}

struct BaziChartYunStart: Codable {
    let year: Int
    let month: Int
    let day: Int
    let hour: Int
    let solar: String
}

struct BaziDaYunItem: Codable, Identifiable {
    var id: Int { index }
    let index: Int
    let ganZhi: String
    let startYear: Int
    let endYear: Int
    let startAge: Int
    let endAge: Int
}

struct BaziChartYun: Codable {
    let forward: Bool
    let start: BaziChartYunStart
    let daYun: [BaziDaYunItem]
}

@MainActor
final class FortuneStore: ObservableObject {
    private let api = APIClient()
    private let deviceIDKey = "mirrorlake.ios.deviceid"
    private let ownerProfilesKey = "mirrorlake.ios.ownerProfiles"
    private let selectedOwnerIDKey = "mirrorlake.ios.selectedOwnerID"
    private let skinModeKey = "mirrorlake.ios.skinMode"
    private let customSkinKey = "mirrorlake.ios.customSkin"

    @Published var selectedDate = Date()
    @Published var marketMonth = Date().startOfMonth
    @Published var homeMonth = Date().startOfMonth
    @Published var activeFilter: MarketFilter = .overall
    @Published var notificationsEnabled = true
    @Published var premiumEnabled = true
    @Published var sessionToken = ""
    @Published var apiUser: APIUser?
    @Published var serverConfig: APIConfigPayload?
    @Published var remoteAlmanac: AlmanacInfo?
    @Published var remoteRecords: [RecordItem] = []
    @Published var agentMeta: AgentMeta?
    @Published var agentResult: AgentReading?
    @Published var agentResultMeta: AgentReadingMeta?
    @Published var remoteChart: BaziChartPayload?
    @Published var usefulGodProfile: UsefulGodProfile?
    @Published var isAgentLoading = false
    @Published var isUsefulGodLoading = false
    @Published var lastError = ""
    @Published var skinMode: SkinMode = .automatic
    @Published var customSkin: WuxingSkin = .water
    @Published var ownerProfiles: [OwnerProfile] = [OwnerProfile.sample]
    @Published var selectedOwnerID: UUID = OwnerProfile.sample.id
    @Published var selectedFlowHourLabel = "子时"

    let pillars = [
        Pillar(title: "年柱", stemBranch: "丁丑", tenGod: "正印", hidden: "己 癸 辛"),
        Pillar(title: "月柱", stemBranch: "丁未", tenGod: "正印", hidden: "己 丁 乙"),
        Pillar(title: "日柱", stemBranch: "戊寅", tenGod: "日主", hidden: "甲 丙 戊"),
        Pillar(title: "时柱", stemBranch: "辛酉", tenGod: "伤官", hidden: "辛")
    ]

    private let fallbackElements = [
        ElementShare(label: "木", value: 18, color: .green),
        ElementShare(label: "火", value: 27, color: .orange),
        ElementShare(label: "土", value: 34, color: .brown),
        ElementShare(label: "金", value: 15, color: .gray),
        ElementShare(label: "水", value: 6, color: .blue)
    ]

    private let fallbackInsights = [
        InsightCard(title: "日主", value: "戊土", description: "厚土稳重，耐压强，但容易因火土偏旺显得紧和燥。"),
        InsightCard(title: "喜用", value: "先水后木", description: "先润燥降火，再谈疏土与推进，不宜继续加重火土。"),
        InsightCard(title: "事业", value: "靠专业成势", description: "适合依靠判断力、表达力和执行力做出长期优势。"),
        InsightCard(title: "情感", value: "先难后稳", description: "标准高、边界感强，成熟之后更容易进入稳定关系。")
    ]

    private let fallbackStageLines = [
        StageLine(title: "当前阶段主题", summary: "先收拢主线，再做扩张。今年更适合做取舍、修正关系边界与精力分配。"),
        StageLine(title: "未来半年", summary: "适合做结构调整、长期内容积累和筛选真正值得投入的合作。")
    ]

    private let fallbackShenSha = [
        ShenShaItem(name: "天乙贵人", matchedPillars: ["年柱", "月柱"], note: "遇事更容易得到规则内帮助与长辈提点，可作辅助参考。"),
        ShenShaItem(name: "文昌", matchedPillars: ["时柱"], note: "利学习、梳理逻辑与书面表达，适合把思路沉淀成方法。"),
        ShenShaItem(name: "桃花", matchedPillars: ["日柱"], note: "会增强人际吸引与表达欲，同时提醒在关系里守边界。")
    ]

    let fallbackRecords = [
        RecordItem(title: "人生运势解读", date: "03/24", tags: ["AI", "流年", "阶段主题"], summary: "先稳结构，再放大成果。适合做节奏上的减法。"),
        RecordItem(title: "今日命势", date: "03/23", tags: ["吉历", "个人"], summary: "适合推进单点目标，不宜把计划铺得太散。")
    ]

    private let calendar = Calendar(identifier: .gregorian)

    init() {
        loadSkinPreferences()
        Task {
            await bootstrap()
        }
    }

    var homeMonthLabel: String { monthFormatter.string(from: homeMonth) }
    var marketMonthLabel: String { monthFormatter.string(from: marketMonth) }
    var owner: OwnerProfile {
        ownerProfiles.first(where: { $0.id == selectedOwnerID }) ?? ownerProfiles.first ?? .sample
    }

    var selectedFortune: DayFortune { buildFortune(for: selectedDate, filter: .overall) }
    var personalFortune: PersonalFortune { buildPersonalFortune(for: selectedDate) }
    var selectedMarketFortune: DayFortune { buildFortune(for: selectedDate, filter: activeFilter) }
    var almanac: AlmanacInfo { remoteAlmanac ?? buildSampleAlmanac(for: selectedDate) }
    var monthSummary: MonthSummary { buildSummary(for: homeMonth) }
    var marketSummary: MonthSummary { buildSummary(for: marketMonth) }
    var weekTrend: [DayFortune] { (0..<7).map { buildFortune(for: calendar.date(byAdding: .day, value: $0, to: selectedDate) ?? selectedDate, filter: .overall) } }
    var records: [RecordItem] { remoteRecords.isEmpty ? fallbackRecords : remoteRecords }

    var marketFlowCards: [FlowSummaryCard] {
        let currentDaYunLabel = currentDaYun(from: remoteChart)?.ganZhi ?? "幼运"
        let parts = almanac.ganzhi.components(separatedBy: " · ")
        let liuNian = parts.indices.contains(0) ? parts[0] : "--"
        let liuYue = parts.indices.contains(1) ? parts[1] : "--"
        return [
            FlowSummaryCard(title: "", subtitle: "运", value: currentDaYunLabel, note: currentDaYunNote),
            FlowSummaryCard(title: "", subtitle: "年", value: liuNian, note: ""),
            FlowSummaryCard(title: "", subtitle: "月", value: liuYue, note: "")
        ]
    }

    var chartUsefulGodProfile: UsefulGodProfile? {
        usefulGodProfile ?? agentResult?.usefulGodProfile
    }

    var autoSkin: WuxingSkin {
        if let favorable = chartUsefulGodProfile?.favorable.first,
           let skin = WuxingSkin.from(elementName: favorable.name) {
            return skin
        }

        if let chart = remoteChart, let inferred = inferredUsefulSkin(from: chart) {
            return inferred
        }

        if let strongest = elements.max(by: { $0.value < $1.value }),
           let skin = WuxingSkin.from(elementName: strongest.label) {
            return skin
        }

        return .water
    }

    var currentSkin: WuxingSkin {
        skinMode == .automatic ? autoSkin : customSkin
    }

    var homeCalendar: [CalendarDayCell] {
        buildCalendar(for: homeMonth, selected: selectedDate, filter: .overall)
    }

    var marketCalendar: [CalendarDayCell] {
        buildCalendar(for: marketMonth, selected: selectedDate, filter: activeFilter)
    }

    var chartPillars: [Pillar] {
        if let chart = remoteChart {
            return [
                makePillar(from: chart.pillars.year),
                makePillar(from: chart.pillars.month),
                makePillar(from: chart.pillars.day),
                makePillar(from: chart.pillars.time)
            ]
        }
        return pillars
    }

    var chartNotes: [String] {
        remoteChart?.notes ?? []
    }

    var agentChartSummary: String {
        if let chart = agentResultMeta?.chart {
            return "当前 Agent 正在按本次请求对应的真太阳时盘 \(chart.lunar.baZi) 解读。"
        }
        guard let chart = remoteChart else {
            return "当前 Agent 仍会基于基础出生资料分析。"
        }
        return "当前将按真太阳时盘 \(chart.lunar.baZi) 来解读；录入时间不会直接作为分析结果展示。"
    }

    var agentMethodologyChecklist: [String] {
        if let items = agentResultMeta?.methodologyChecklist, !items.isEmpty {
            return items
        }
        return agentMeta?.methodologyChecklist ?? []
    }

    var agentSources: [AgentSource] {
        if let items = agentResultMeta?.sources, !items.isEmpty {
            return items
        }
        return agentMeta?.sources ?? []
    }

    var agentPlatformComparisonNotes: [String] {
        if let items = agentResultMeta?.platformComparisonNotes, !items.isEmpty {
            return items
        }
        return agentMeta?.platformComparisonNotes ?? []
    }

    var elements: [ElementShare] {
        guard let chart = remoteChart else { return fallbackElements }
        let scores = calculateElementDistribution(from: chart)
        return ["木", "火", "土", "金", "水"].map { label in
            ElementShare(label: label, value: scores[label] ?? 0, color: color(for: label))
        }
    }

    var insights: [InsightCard] {
        guard let chart = remoteChart else { return fallbackInsights }
        return buildInsights(from: chart)
    }

    var stageLines: [StageLine] {
        guard let chart = remoteChart else { return fallbackStageLines }
        return buildStageLines(from: chart)
    }

    var shenShaItems: [ShenShaItem] {
        guard let chart = remoteChart else { return fallbackShenSha }
        let items = buildShenShaItems(from: chart)
        return items.isEmpty ? fallbackShenSha : items
    }

    var flowDayCalendar: [CalendarDayCell] {
        buildCalendar(for: marketMonth, selected: selectedDate, filter: .overall)
    }

    var flowDayStrip: [CalendarDayCell] {
        let monthStart = marketMonth.startOfMonth
        let range = calendar.range(of: .day, in: .month, for: monthStart) ?? 1..<31
        return range.compactMap { day in
            guard let date = calendar.date(byAdding: .day, value: day - 1, to: monthStart) else { return nil }
            let fortune = buildFortune(for: date, filter: .overall)
            return CalendarDayCell(
                id: Self.dayKey(from: date),
                date: date,
                label: "\(day)",
                score: fortune.score,
                level: fortune.level,
                isToday: calendar.isDateInToday(date),
                isSelected: calendar.isDate(date, inSameDayAs: selectedDate)
            )
        }
    }

    var flowHours: [FlowHourItem] {
        let labels = [
            ("子时", "23:00-00:59"),
            ("丑时", "01:00-02:59"),
            ("寅时", "03:00-04:59"),
            ("卯时", "05:00-06:59"),
            ("辰时", "07:00-08:59"),
            ("巳时", "09:00-10:59"),
            ("午时", "11:00-12:59"),
            ("未时", "13:00-14:59"),
            ("申时", "15:00-16:59"),
            ("酉时", "17:00-18:59"),
            ("戌时", "19:00-20:59"),
            ("亥时", "21:00-22:59")
        ]
        let base = calendar.component(.day, from: selectedDate) + calendar.component(.month, from: selectedDate) * 2
        return labels.enumerated().map { index, item in
            let score = 62 + ((base + index * 7) % 34)
            let level = score >= 88 ? "吉" : (score >= 75 ? "平" : "收")
            return FlowHourItem(
                label: item.0,
                range: item.1,
                level: level,
                score: score,
                note: flowHourNote(label: item.0, level: level),
                isSelected: selectedFlowHourLabel == item.0
            )
        }
    }

    var selectedFlowDayGanzhi: String {
        flowDayGanzhi(for: selectedDate)
    }

    func previousHomeMonth() {
        homeMonth = calendar.date(byAdding: .month, value: -1, to: homeMonth) ?? homeMonth
    }

    func nextHomeMonth() {
        homeMonth = calendar.date(byAdding: .month, value: 1, to: homeMonth) ?? homeMonth
    }

    func previousMarketMonth() {
        marketMonth = calendar.date(byAdding: .month, value: -1, to: marketMonth) ?? marketMonth
    }

    func nextMarketMonth() {
        marketMonth = calendar.date(byAdding: .month, value: 1, to: marketMonth) ?? marketMonth
    }

    func select(date: Date) {
        selectedDate = date
        if !flowHours.contains(where: { $0.label == selectedFlowHourLabel }) {
            selectedFlowHourLabel = "子时"
        }
        Task {
            await refreshSelectedDateData()
        }
    }

    func selectFlowHour(_ label: String) {
        selectedFlowHourLabel = label
    }

    func setSkinMode(_ mode: SkinMode) {
        skinMode = mode
        persistSkinPreferences()
    }

    func setCustomSkin(_ skin: WuxingSkin) {
        customSkin = skin
        persistSkinPreferences()
    }

    func bootstrap() async {
        do {
            if AppConfig.usesReleasePlaceholderAPI {
                lastError = "当前是分享版占位后端地址，请先在 Release 配置里填写正式 HTTPS 接口域名。"
            }
            loadOwnerProfiles()
            serverConfig = try await api.fetchConfig()
            let auth = try await api.devLogin(deviceId: deviceID(), nickname: owner.name, city: owner.city)
            sessionToken = auth.token
            apiUser = auth.user
            premiumEnabled = auth.user.premium
            let me = try await api.fetchCurrentUser(token: auth.token)
            apiUser = me
            remoteRecords = try await api.fetchRecords(token: auth.token)
            agentMeta = try? await api.fetchAgentMeta()
            remoteChart = try? await fetchChart(for: owner)
            if remoteChart != nil {
                usefulGodProfile = try? await fetchUsefulGodAnalysis(for: owner)
            }
            await refreshSelectedDateData()
        } catch {
            lastError = error.localizedDescription
        }
    }

    func selectOwner(id: UUID) {
        guard selectedOwnerID != id else { return }
        selectedOwnerID = id
        persistOwnerProfiles()
        Task {
            await reloadOwnerDrivenData()
        }
    }

    func saveOwnerProfile(_ profile: OwnerProfile) {
        if let index = ownerProfiles.firstIndex(where: { $0.id == profile.id }) {
            ownerProfiles[index] = profile
        } else {
            ownerProfiles.append(profile)
        }
        selectedOwnerID = profile.id
        persistOwnerProfiles()
        Task {
            await reloadOwnerDrivenData()
        }
    }

    func deleteOwnerProfile(id: UUID) {
        guard ownerProfiles.count > 1 else { return }
        ownerProfiles.removeAll { $0.id == id }
        if selectedOwnerID == id, let fallback = ownerProfiles.first {
            selectedOwnerID = fallback.id
        }
        persistOwnerProfiles()
        Task {
            await reloadOwnerDrivenData()
        }
    }

    func requestAgentReading(question: String, focus: String = "overall") async {
        guard !sessionToken.isEmpty else {
            lastError = "当前未登录后端服务"
            return
        }

        isAgentLoading = true
        defer { isAgentLoading = false }

        do {
            let payload = AgentRequestPayload(
                name: owner.name,
                birthdate: owner.birthdate,
                birthtime: owner.birthtime,
                gender: owner.gender,
                city: owner.city,
                focus: focus,
                question: question,
                selectedDate: Self.dayKey(from: selectedDate),
                latitude: remoteChart?.analysis.location.latitude,
                longitude: remoteChart?.analysis.location.longitude,
                timezoneOffsetMinutes: remoteChart?.analysis.location.utcOffsetMinutes,
                daylightSavingMinutes: remoteChart?.analysis.location.daylightSavingMinutes,
                clockMode: "true_solar",
                ziHourMode: remoteChart?.analysis.rules.ziHourMode ?? "split",
                yearBoundaryMode: remoteChart?.analysis.rules.yearBoundaryMode ?? "li_chun_exact",
                monthBoundaryMode: remoteChart?.analysis.rules.monthBoundaryMode ?? "jie_qi_exact",
                yunCalculationMode: remoteChart?.analysis.rules.yunCalculationMode ?? "minute"
            )
            let response = try await api.fetchAgentReading(token: sessionToken, payload: payload)
            agentResult = response.data
            agentResultMeta = response.meta
            usefulGodProfile = response.data.usefulGodProfile
        } catch {
            lastError = error.localizedDescription
        }
    }

    func clearAgentResult() {
        agentResult = nil
        agentResultMeta = nil
    }

    private func refreshSelectedDateData() async {
        do {
            remoteAlmanac = try await api.fetchAlmanac(date: Self.dayKey(from: selectedDate))
        } catch {
            lastError = error.localizedDescription
        }
    }

    private func reloadOwnerDrivenData() async {
        do {
            if !sessionToken.isEmpty {
                let auth = try await api.devLogin(deviceId: deviceID(), nickname: owner.name, city: owner.city)
                sessionToken = auth.token
                apiUser = auth.user
            }
            remoteChart = try? await fetchChart(for: owner)
            if remoteChart != nil {
                usefulGodProfile = try? await fetchUsefulGodAnalysis(for: owner)
            } else {
                usefulGodProfile = nil
            }
            clearAgentResult()
            await refreshSelectedDateData()
        } catch {
            lastError = error.localizedDescription
        }
    }

    private func fetchChart(for owner: OwnerProfile) async throws -> BaziChartPayload {
        try await api.fetchBaziChart(payload: BaziChartRequestPayload(
            birthdate: owner.birthdate,
            birthtime: owner.birthtime,
            gender: owner.gender,
            city: owner.city,
            latitude: owner.latitude,
            longitude: owner.longitude,
            clockMode: "true_solar",
            ziHourMode: "split",
            yearBoundaryMode: "li_chun_exact",
            monthBoundaryMode: "jie_qi_exact",
            yunCalculationMode: "minute"
        ))
    }

    private func fetchUsefulGodAnalysis(for owner: OwnerProfile) async throws -> UsefulGodProfile {
        guard !sessionToken.isEmpty else { throw APIClientError.server("当前未登录后端服务") }
        isUsefulGodLoading = true
        defer { isUsefulGodLoading = false }
        let payload = AgentRequestPayload(
            name: owner.name,
            birthdate: owner.birthdate,
            birthtime: owner.birthtime,
            gender: owner.gender,
            city: owner.city,
            focus: "overall",
            question: "请按渊海子平框架判断这张盘的喜用神、忌神，并给出心理与行为建议。",
            selectedDate: Self.dayKey(from: selectedDate),
            latitude: remoteChart?.analysis.location.latitude ?? owner.latitude,
            longitude: remoteChart?.analysis.location.longitude ?? owner.longitude,
            timezoneOffsetMinutes: remoteChart?.analysis.location.utcOffsetMinutes,
            daylightSavingMinutes: remoteChart?.analysis.location.daylightSavingMinutes,
            clockMode: "true_solar",
            ziHourMode: remoteChart?.analysis.rules.ziHourMode ?? "split",
            yearBoundaryMode: remoteChart?.analysis.rules.yearBoundaryMode ?? "li_chun_exact",
            monthBoundaryMode: remoteChart?.analysis.rules.monthBoundaryMode ?? "jie_qi_exact",
            yunCalculationMode: remoteChart?.analysis.rules.yunCalculationMode ?? "minute"
        )
        let response = try await api.fetchUsefulGodAnalysis(token: sessionToken, payload: payload)
        return response.data
    }

    private func loadOwnerProfiles() {
        let decoder = JSONDecoder()
        if
            let data = UserDefaults.standard.data(forKey: ownerProfilesKey),
            let decoded = try? decoder.decode([OwnerProfile].self, from: data),
            !decoded.isEmpty
        {
            ownerProfiles = decoded
        } else {
            ownerProfiles = [OwnerProfile.sample]
        }

        if
            let rawID = UserDefaults.standard.string(forKey: selectedOwnerIDKey),
            let parsedID = UUID(uuidString: rawID),
            ownerProfiles.contains(where: { $0.id == parsedID })
        {
            selectedOwnerID = parsedID
        } else {
            selectedOwnerID = ownerProfiles.first?.id ?? OwnerProfile.sample.id
        }
    }

    private func loadSkinPreferences() {
        if let rawMode = UserDefaults.standard.string(forKey: skinModeKey),
           let parsedMode = SkinMode(rawValue: rawMode) {
            skinMode = parsedMode
        }

        if let rawSkin = UserDefaults.standard.string(forKey: customSkinKey),
           let parsedSkin = WuxingSkin(rawValue: rawSkin) {
            customSkin = parsedSkin
        }
    }

    private func persistOwnerProfiles() {
        let encoder = JSONEncoder()
        if let data = try? encoder.encode(ownerProfiles) {
            UserDefaults.standard.set(data, forKey: ownerProfilesKey)
        }
        UserDefaults.standard.set(selectedOwnerID.uuidString, forKey: selectedOwnerIDKey)
    }

    private func persistSkinPreferences() {
        UserDefaults.standard.set(skinMode.rawValue, forKey: skinModeKey)
        UserDefaults.standard.set(customSkin.rawValue, forKey: customSkinKey)
    }

    private func buildCalendar(for month: Date, selected: Date, filter: MarketFilter) -> [CalendarDayCell] {
        let monthStart = month.startOfMonth
        let range = calendar.range(of: .day, in: .month, for: monthStart) ?? 1..<31
        let leadingSpaces = max((calendar.component(.weekday, from: monthStart) - 1), 0)
        var cells: [CalendarDayCell] = Array(repeating: CalendarDayCell(id: UUID().uuidString, date: nil, label: "", score: nil, level: nil, isToday: false, isSelected: false), count: leadingSpaces)

        for day in range {
            let date = calendar.date(byAdding: .day, value: day - 1, to: monthStart) ?? monthStart
            let fortune = buildFortune(for: date, filter: filter)
            cells.append(
                CalendarDayCell(
                    id: Self.dayKey(from: date),
                    date: date,
                    label: "\(day)",
                    score: fortune.score,
                    level: fortune.level,
                    isToday: calendar.isDateInToday(date),
                    isSelected: calendar.isDate(date, inSameDayAs: selected)
                )
            )
        }

        while cells.count % 7 != 0 {
            cells.append(CalendarDayCell(id: UUID().uuidString, date: nil, label: "", score: nil, level: nil, isToday: false, isSelected: false))
        }

        return cells
    }

    private func buildFortune(for date: Date, filter: MarketFilter) -> DayFortune {
        let day = calendar.component(.day, from: date)
        let month = calendar.component(.month, from: date)
        let weekday = calendar.component(.weekday, from: date)
        let base = (day * 11 + month * 7 + weekday * 5 + filter.rawValue.count * 9) % 38
        let score = 62 + base
        let level: DayLevel = score >= 88 ? .rise : (score >= 74 ? .steady : .low)

        let titles: [DayLevel: String] = [
            .rise: "局势开阔，适合乘势推进",
            .steady: "局势未明，先观察再行动",
            .low: "宜收势整顿，避免硬碰"
        ]

        let copies: [DayLevel: String] = [
            .rise: "外部阻力偏弱，适合处理关键节点、排期与正式表达。",
            .steady: "节奏尚可，但更适合做取舍和小步推进，不宜把战线拉得太长。",
            .low: "今天更适合收拢精力、优化结构，把注意力放在最必要的一件事上。"
        ]

        let quote: [DayLevel: String] = [
            .rise: "顺势做减法，比盲目加码更有效。",
            .steady: "先把手头事情做稳，再去争更大的机会。",
            .low: "收势不是退步，而是给下一次发力留空间。"
        ]

        return DayFortune(
            id: Self.dayKey(from: date),
            date: date,
            score: score,
            title: titles[level] ?? "今日运势",
            copy: copies[level] ?? "",
            quote: quote[level] ?? "",
            level: level,
            good: level == .rise ? ["开会拍板", "推进合作", "完成签署"] : level == .steady ? ["整理计划", "细化流程", "安静学习"] : ["复盘检视", "清理旧物", "减少社交"],
            bad: level == .rise ? ["临时反悔", "分心并行", "拖延"] : level == .steady ? ["冲动下结论", "立过量目标", "把节奏打乱"] : ["硬碰硬", "情绪发散", "仓促承诺"]
        )
    }

    private func buildPersonalFortune(for date: Date) -> PersonalFortune {
        let overall = buildFortune(for: date, filter: .overall)
        return PersonalFortune(
            score: min(overall.score + 4, 99),
            headline: "个人运势略高于时势，适合把握细节机会。",
            summary: "命主当日更适合做精准决策、收口杂务和确认边界，感情与协作里宜柔和表达。",
            luckyColor: ["雾蓝", "松绿", "月白", "玄青"][calendar.component(.day, from: date) % 4],
            luckyDirection: ["正东", "东南", "正南", "西北"][calendar.component(.weekday, from: date) % 4],
            luckyTime: ["07:00-09:00", "11:00-13:00", "15:00-17:00"][calendar.component(.day, from: date) % 3],
            favorable: ["宜先稳后快", "适合单点推进", "记得留有余地"]
        )
    }

    private func buildSampleAlmanac(for date: Date) -> AlmanacInfo {
        let month = calendar.component(.month, from: date)
        let day = calendar.component(.day, from: date)
        return AlmanacInfo(
            lunarLabel: "农历二月\(day)",
            ganzhi: "丙午年 · 辛卯月 · 戊寅日",
            dayType: day % 3 == 0 ? "黄道吉日" : "平日",
            chong: month % 2 == 0 ? "猴" : "龙",
            sha: month % 2 == 0 ? "北" : "西",
            yi: ["会友", "整理计划", "确认方案"],
            ji: ["争执", "仓促签约", "夜间熬心"],
            pengZu: "戊不受田，寅不祭祀",
            gods: ["喜神东南", "福神正北", "财神正西"]
        )
    }

    private func buildSummary(for month: Date) -> MonthSummary {
        let cells = buildCalendar(for: month, selected: selectedDate, filter: .overall).compactMap(\.date)
        let fortunes = cells.map { buildFortune(for: $0, filter: .overall) }
        let scores = fortunes.map(\.score)
        let average = scores.reduce(0, +) / max(scores.count, 1)
        let sorted = fortunes.sorted { $0.score > $1.score }
        let best = sorted.prefix(3).map { shortDateFormatter.string(from: $0.date) }
        let caution = sorted.suffix(3).map { shortDateFormatter.string(from: $0.date) }
        return MonthSummary(
            averageScore: average,
            bestDays: Array(best),
            cautionDays: caution.reversed(),
            theme: "本月整体更适合先稳结构、后做推进。关键节点不在数量，而在节奏是否拿捏准确。"
        )
    }

    static func dayKey(from date: Date) -> String {
        let formatter = DateFormatter()
        formatter.dateFormat = "yyyy-MM-dd"
        return formatter.string(from: date)
    }

    private func deviceID() -> String {
        if let value = UserDefaults.standard.string(forKey: deviceIDKey) {
            return value
        }
        let value = UUID().uuidString.lowercased()
        UserDefaults.standard.set(value, forKey: deviceIDKey)
        return value
    }

    private var monthFormatter: DateFormatter {
        let formatter = DateFormatter()
        formatter.locale = Locale(identifier: "zh_CN")
        formatter.dateFormat = "yyyy年M月"
        return formatter
    }

    private var shortDateFormatter: DateFormatter {
        let formatter = DateFormatter()
        formatter.locale = Locale(identifier: "zh_CN")
        formatter.dateFormat = "M/d"
        return formatter
    }

    private func makePillar(from payload: BaziPillarPayload) -> Pillar {
        Pillar(
            title: payload.title,
            stemBranch: payload.value,
            tenGod: payload.tenGodGan,
            hidden: payload.hiddenGan.joined(separator: " ")
        )
    }

    func flowDayGanzhi(for date: Date) -> String {
        let parts = almanac.ganzhi.components(separatedBy: " · ")
        guard parts.indices.contains(2) else { return "--" }
        let currentDayGanzhi = parts[2]
        guard let baseIndex = Self.sexagenaryCycle.firstIndex(of: currentDayGanzhi) else { return currentDayGanzhi }
        let dayDelta = calendar.dateComponents([.day], from: selectedDate.startOfDay(in: calendar), to: date.startOfDay(in: calendar)).day ?? 0
        let adjusted = (baseIndex + dayDelta).positiveModulo(Self.sexagenaryCycle.count)
        return Self.sexagenaryCycle[adjusted]
    }

    private func flowHourNote(label: String, level: String) -> String {
        switch (label, level) {
        case ("子时", "吉"): return "利定念起局"
        case ("丑时", "吉"): return "利稳住节奏"
        case ("寅时", "吉"): return "利先发一步"
        case ("卯时", "吉"): return "利见人沟通"
        case ("辰时", "吉"): return "利推进正事"
        case ("巳时", "吉"): return "利表达定案"
        case ("午时", "吉"): return "利借势拍板"
        case ("未时", "吉"): return "利收拢资源"
        case ("申时", "吉"): return "利处理要务"
        case ("酉时", "吉"): return "利成果落袋"
        case ("戌时", "吉"): return "利复盘定策"
        case ("亥时", "吉"): return "利静思养神"
        case (_, "平"): return "宜稳步行事"
        default: return "宜收势少动"
        }
    }

    private func calculateElementDistribution(from chart: BaziChartPayload) -> [String: Int] {
        var raw: [String: ElementScore] = [
            "木": ElementScore(),
            "火": ElementScore(),
            "土": ElementScore(),
            "金": ElementScore(),
            "水": ElementScore()
        ]

        let pillars = [chart.pillars.year, chart.pillars.month, chart.pillars.day, chart.pillars.time]
        for pillar in pillars {
            if let element = elementOfStem(pillar.gan) {
                raw[element, default: ElementScore()].stem += 12
            }
            for (index, hidden) in pillar.hiddenGan.enumerated() {
                guard let element = elementOfStem(hidden) else { continue }
                raw[element, default: ElementScore()].hidden += hiddenWeight(index)
            }
        }

        let total = raw.values.reduce(0.0) { $0 + $1.total }
        guard total > 0 else { return [:] }

        var distributed: [String: Int] = [:]
        var allocated = 0
        let labels = ["木", "火", "土", "金", "水"]
        for label in labels.dropLast() {
            let value = Int((raw[label]?.total ?? 0) / total * 100.0)
            distributed[label] = value
            allocated += value
        }
        if let last = labels.last {
            distributed[last] = max(0, 100 - allocated)
        }
        return distributed
    }

    private func buildInsights(from chart: BaziChartPayload) -> [InsightCard] {
        let dayStem = chart.pillars.day.gan
        let dayElement = elementOfStem(dayStem) ?? "土"
        let distribution = calculateElementDistribution(from: chart)
        let strongest = distribution.max { lhs, rhs in lhs.value < rhs.value }?.key ?? dayElement
        let weakest = distribution.min { lhs, rhs in lhs.value < rhs.value }?.key ?? "水"
        let monthPillar = chart.pillars.month
        let currentDaYun = currentDaYun(from: chart)

        return [
            InsightCard(
                title: "日主",
                value: "\(chart.pillars.day.gan) · \(dayElement)",
                description: "以日干为核心，当前月柱 \(monthPillar.value) 提供了主要的季节背景，解盘应先看月令再看十神。"
            ),
            InsightCard(
                title: "五行结构",
                value: "偏强在 \(strongest)，偏弱在 \(weakest)",
                description: "这版按天干、地支藏干实时折算，不再用静态示意条。"
            ),
            InsightCard(
                title: "当前大运",
                value: currentDaYun?.ganZhi.isEmpty == false ? currentDaYun!.ganZhi : "幼运阶段",
                description: currentDaYun != nil
                    ? "\(currentDaYun!.startYear)-\(currentDaYun!.endYear)，年龄 \(currentDaYun!.startAge)-\(currentDaYun!.endAge)。"
                    : "当前仍在起运前后衔接期，更适合先看底盘结构与流年触发。"
            )
        ]
    }

    private func buildStageLines(from chart: BaziChartPayload) -> [StageLine] {
        let current = currentDaYun(from: chart)
        let next = nextDaYun(from: chart)
        var lines: [StageLine] = []

        if let current {
            lines.append(
                StageLine(
                    title: "当前大运 · \(current.ganZhi.isEmpty ? "幼运" : current.ganZhi)",
                    summary: "\(current.startYear)-\(current.endYear)｜年龄 \(current.startAge)-\(current.endAge)。这一段是你当下最该优先参考的阶段主线。"
                )
            )
        }

        if let next {
            lines.append(
                StageLine(
                    title: "下一步 · \(next.ganZhi)",
                    summary: "从 \(next.startYear) 起进入下一步大运，适合提前对照喜忌、布局方向和节奏变化。"
                )
            )
        }

        lines.append(
            StageLine(
                title: "起运信息",
                summary: "\(chart.yun.forward ? "顺行" : "逆行")，起运时间 \(chart.yun.start.solar)。命格页现在直接按引擎结果展示，不再写死示例。"
            )
        )

        return lines
    }

    private func buildShenShaItems(from chart: BaziChartPayload) -> [ShenShaItem] {
        let pillars = [
            ("年柱", chart.pillars.year.zhi),
            ("月柱", chart.pillars.month.zhi),
            ("日柱", chart.pillars.day.zhi),
            ("时柱", chart.pillars.time.zhi)
        ]
        let zhiMap = Dictionary(uniqueKeysWithValues: pillars)
        let dayGan = chart.pillars.day.gan
        let dayZhi = chart.pillars.day.zhi
        let yearZhi = chart.pillars.year.zhi
        var result: [ShenShaItem] = []

        func matchedPillars(targetZhi: String) -> [String] {
            zhiMap.compactMap { key, value in value == targetZhi ? key : nil }.sorted()
        }

        func target(for zhi: String, table: [Set<String>: String]) -> String? {
            for (group, value) in table where group.contains(zhi) {
                return value
            }
            return nil
        }

        let tianYiMap: [String: [String]] = [
            "甲": ["丑", "未"], "戊": ["丑", "未"], "庚": ["丑", "未"],
            "乙": ["子", "申"], "己": ["子", "申"],
            "丙": ["亥", "酉"], "丁": ["亥", "酉"],
            "壬": ["巳", "卯"], "癸": ["巳", "卯"],
            "辛": ["午", "寅"]
        ]
        if let targets = tianYiMap[dayGan] {
            let matched = targets.flatMap { matchedPillars(targetZhi: $0) }
            if !matched.isEmpty {
                result.append(ShenShaItem(name: "天乙贵人", matchedPillars: matched, note: "辅助看贵人与缓冲力，关键时刻更容易得到提点与托举。"))
            }
        }

        if let peachTarget = target(for: dayZhi, table: [
            Set(["寅", "午", "戌"]): "卯",
            Set(["申", "子", "辰"]): "酉",
            Set(["亥", "卯", "未"]): "子",
            Set(["巳", "酉", "丑"]): "午"
        ]) {
            let matched = matchedPillars(targetZhi: peachTarget)
            if !matched.isEmpty {
                result.append(ShenShaItem(name: "桃花", matchedPillars: matched, note: "增强人际吸引与表达欲，也提醒关系上不要凭一时情绪推进。"))
            }
        }

        if let yiMaTarget = target(for: yearZhi, table: [
            Set(["寅", "午", "戌"]): "申",
            Set(["申", "子", "辰"]): "寅",
            Set(["亥", "卯", "未"]): "巳",
            Set(["巳", "酉", "丑"]): "亥"
        ]) {
            let matched = matchedPillars(targetZhi: yiMaTarget)
            if !matched.isEmpty {
                result.append(ShenShaItem(name: "驿马", matchedPillars: matched, note: "多主变动、迁移与节奏切换，适合把变化当作重新布局。"))
            }
        }

        if let huaGaiTarget = target(for: yearZhi, table: [
            Set(["寅", "午", "戌"]): "戌",
            Set(["申", "子", "辰"]): "辰",
            Set(["亥", "卯", "未"]): "未",
            Set(["巳", "酉", "丑"]): "丑"
        ]) {
            let matched = matchedPillars(targetZhi: huaGaiTarget)
            if !matched.isEmpty {
                result.append(ShenShaItem(name: "华盖", matchedPillars: matched, note: "偏向独处、思辨与审美，适合深钻专业但也要防自我封闭。"))
            }
        }

        let wenChangMap: [String: String] = [
            "甲": "巳", "乙": "午", "丙": "申", "丁": "酉", "戊": "申",
            "己": "酉", "庚": "亥", "辛": "子", "壬": "寅", "癸": "卯"
        ]
        if let wenChangTarget = wenChangMap[dayGan] {
            let matched = matchedPillars(targetZhi: wenChangTarget)
            if !matched.isEmpty {
                result.append(ShenShaItem(name: "文昌", matchedPillars: matched, note: "利学习、写作、表达和结构化思考，适合把经验沉淀成体系。"))
            }
        }

        return result
    }

    private func inferredUsefulSkin(from chart: BaziChartPayload) -> WuxingSkin? {
        let monthZhi = chart.pillars.month.zhi
        let dayGan = chart.pillars.day.gan
        guard let dayMaster = elementOfStem(dayGan) else { return nil }

        if dayMaster == "土" && ["巳", "午", "未"].contains(monthZhi) {
            var scores: [String: Int] = ["木": 0, "火": 0, "土": 0, "金": 0, "水": 0]
            let pillars = [chart.pillars.year, chart.pillars.month, chart.pillars.day, chart.pillars.time]
            for (index, pillar) in pillars.enumerated() {
                if let element = elementOfStem(pillar.gan) {
                    scores[element, default: 0] += index == 1 ? 12 : 10
                }
                for hidden in pillar.hiddenGan {
                    if let element = elementOfStem(hidden) {
                        scores[element, default: 0] += index == 1 ? 6 : 4
                    }
                }
            }

            let fireEarth = (scores["火"] ?? 0) + (scores["土"] ?? 0)
            let others = (scores["木"] ?? 0) + (scores["金"] ?? 0) + (scores["水"] ?? 0)
            if fireEarth >= others {
                return .water
            }
        }

        return nil
    }

    private func compactTrueSolarText(from chart: BaziChartPayload) -> String {
        let trimmed = chart.analysis.trueSolarTime.replacingOccurrences(of: ":\\d{2}$", with: "", options: .regularExpression)
        let shichen = chart.pillars.time.zhi.isEmpty ? "" : " \(chart.pillars.time.zhi)时"
        return trimmed + shichen
    }

    private var currentDaYunNote: String {
        guard let chart = remoteChart, let current = currentDaYun(from: chart) else {
            return "当前仍在幼运或起运前后阶段。"
        }
        return "\(current.startYear)-\(current.endYear) · \(current.startAge)-\(current.endAge)岁"
    }

    private func currentDaYun(from chart: BaziChartPayload?) -> BaziDaYunItem? {
        guard let chart else { return nil }
        let year = Calendar(identifier: .gregorian).component(.year, from: Date())
        return chart.yun.daYun.first(where: { $0.startYear <= year && year <= $0.endYear && !$0.ganZhi.isEmpty })
    }

    private func nextDaYun(from chart: BaziChartPayload) -> BaziDaYunItem? {
        let year = Calendar(identifier: .gregorian).component(.year, from: Date())
        return chart.yun.daYun.first(where: { $0.startYear > year && !$0.ganZhi.isEmpty })
    }

    private func elementOfStem(_ stem: String) -> String? {
        switch stem {
        case "甲", "乙": return "木"
        case "丙", "丁": return "火"
        case "戊", "己": return "土"
        case "庚", "辛": return "金"
        case "壬", "癸": return "水"
        default: return nil
        }
    }

    private func hiddenWeight(_ index: Int) -> Double {
        switch index {
        case 0: return 8
        case 1: return 5
        default: return 3
        }
    }

    private func color(for label: String) -> Color {
        switch label {
        case "木": return .green
        case "火": return .orange
        case "土": return .brown
        case "金": return .gray
        case "水": return .blue
        default: return .gray
        }
    }

    private static let sexagenaryCycle: [String] = [
        "甲子", "乙丑", "丙寅", "丁卯", "戊辰", "己巳", "庚午", "辛未", "壬申", "癸酉",
        "甲戌", "乙亥", "丙子", "丁丑", "戊寅", "己卯", "庚辰", "辛巳", "壬午", "癸未",
        "甲申", "乙酉", "丙戌", "丁亥", "戊子", "己丑", "庚寅", "辛卯", "壬辰", "癸巳",
        "甲午", "乙未", "丙申", "丁酉", "戊戌", "己亥", "庚子", "辛丑", "壬寅", "癸卯",
        "甲辰", "乙巳", "丙午", "丁未", "戊申", "己酉", "庚戌", "辛亥", "壬子", "癸丑",
        "甲寅", "乙卯", "丙辰", "丁巳", "戊午", "己未", "庚申", "辛酉", "壬戌", "癸亥"
    ]
}

private extension Date {
    var startOfMonth: Date {
        let calendar = Calendar(identifier: .gregorian)
        return calendar.date(from: calendar.dateComponents([.year, .month], from: self)) ?? self
    }

    func startOfDay(in calendar: Calendar) -> Date {
        calendar.startOfDay(for: self)
    }
}

private extension Int {
    func positiveModulo(_ rhs: Int) -> Int {
        let result = self % rhs
        return result >= 0 ? result : result + rhs
    }
}
