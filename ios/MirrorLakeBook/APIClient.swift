import Foundation

enum AppConfig {
    static let defaultDebugBaseURL = "http://127.0.0.1:8787"
    static let releasePlaceholderBaseURL = "https://api.your-domain.com"

    static var apiBaseURLString: String {
        if let configured = Bundle.main.object(forInfoDictionaryKey: "APIBaseURL") as? String,
           !configured.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty {
            return configured
        }
        #if DEBUG
        return defaultDebugBaseURL
        #else
        return releasePlaceholderBaseURL
        #endif
    }

    static var apiBaseURL: URL {
        guard let url = URL(string: apiBaseURLString) else {
            return URL(string: defaultDebugBaseURL)!
        }
        return url
    }

    static var usesReleasePlaceholderAPI: Bool {
        apiBaseURLString == releasePlaceholderBaseURL
    }
}

struct AgentRequestPayload: Codable {
    let name: String
    let birthdate: String
    let birthtime: String
    let gender: String
    let city: String
    let focus: String
    let question: String
    let selectedDate: String
    let latitude: Double?
    let longitude: Double?
    let timezoneOffsetMinutes: Int?
    let daylightSavingMinutes: Int?
    let clockMode: String?
    let ziHourMode: String?
    let yearBoundaryMode: String?
    let monthBoundaryMode: String?
    let yunCalculationMode: String?
}

struct BaziChartRequestPayload: Codable {
    let birthdate: String
    let birthtime: String
    let gender: String
    let city: String
    let latitude: Double?
    let longitude: Double?
    let clockMode: String
    let ziHourMode: String
    let yearBoundaryMode: String
    let monthBoundaryMode: String
    let yunCalculationMode: String
}

enum APIClientError: LocalizedError {
    case invalidResponse
    case server(String)

    var errorDescription: String? {
        switch self {
        case .invalidResponse:
            return "服务返回格式异常"
        case .server(let message):
            return message
        }
    }
}

struct APIClient {
    let baseURL: URL
    let decoder: JSONDecoder
    let encoder: JSONEncoder

    init(baseURL: URL = AppConfig.apiBaseURL) {
        self.baseURL = baseURL

        let decoder = JSONDecoder()
        self.decoder = decoder

        let encoder = JSONEncoder()
        self.encoder = encoder
    }

    func fetchConfig() async throws -> APIConfigPayload {
        let response: APIConfigResponse = try await request(path: "/api/config", method: "GET", body: Optional<String>.none, token: nil)
        return response.config
    }

    func devLogin(deviceId: String, nickname: String, city: String) async throws -> AuthResponse {
        try await request(
            path: "/api/auth/dev-login",
            method: "POST",
            body: [
                "deviceId": deviceId,
                "nickname": nickname,
                "city": city
            ],
            token: nil
        )
    }

    func fetchCurrentUser(token: String) async throws -> APIUser {
        let response: CurrentUserResponse = try await request(path: "/api/user/me", method: "GET", body: Optional<String>.none, token: token)
        return response.user
    }

    func fetchAlmanac(date: String) async throws -> AlmanacInfo {
        let response: AlmanacResponse = try await request(path: "/api/almanac?date=\(date)", method: "GET", body: Optional<String>.none, token: nil)
        return AlmanacInfo(
            lunarLabel: response.data.lunarLabel,
            ganzhi: response.data.ganzhi,
            dayType: response.data.dayType,
            chong: response.data.chong,
            sha: response.data.sha,
            yi: response.data.yi,
            ji: response.data.ji,
            pengZu: response.data.pengZu,
            gods: [response.data.gods.xi, response.data.gods.fu, response.data.gods.cai]
        )
    }

    func fetchRecords(token: String) async throws -> [RecordItem] {
        let response: RecordsResponse = try await request(path: "/api/records", method: "GET", body: Optional<String>.none, token: token)
        return response.records.map {
            RecordItem(
                title: $0.headline.isEmpty ? "命理记录" : $0.headline,
                date: String($0.createdAt.prefix(10)),
                tags: $0.focus.components(separatedBy: ":"),
                summary: $0.overview.isEmpty ? ($0.question.isEmpty ? "暂无摘要" : $0.question) : $0.overview
            )
        }
    }

    func fetchAgentMeta() async throws -> AgentMeta {
        let response: AgentMetaResponse = try await request(path: "/api/agent/meta", method: "GET", body: Optional<String>.none, token: nil)
        return response.data
    }

    func fetchAgentReading(token: String, payload: AgentRequestPayload) async throws -> AgentReadingResponse {
        try await request(path: "/api/agent/bazi-reading", method: "POST", body: payload, token: token)
    }

    func fetchUsefulGodAnalysis(token: String, payload: AgentRequestPayload) async throws -> UsefulGodResponse {
        try await request(path: "/api/agent/useful-gods", method: "POST", body: payload, token: token)
    }

    func fetchBaziChart(payload: BaziChartRequestPayload) async throws -> BaziChartPayload {
        let response: BaziChartResponse = try await request(path: "/api/bazi/chart", method: "POST", body: payload, token: nil)
        return response.data
    }

    private func request<T: Decodable, Body: Encodable>(
        path: String,
        method: String,
        body: Body?,
        token: String?
    ) async throws -> T {
        var request = URLRequest(url: baseURL.appending(path: path))
        request.httpMethod = method
        request.setValue("application/json", forHTTPHeaderField: "Content-Type")
        if let token, !token.isEmpty {
            request.setValue("Bearer \(token)", forHTTPHeaderField: "Authorization")
        }
        if let body {
            request.httpBody = try encoder.encode(body)
        }

        let (data, response) = try await URLSession.shared.data(for: request)
        guard let httpResponse = response as? HTTPURLResponse else {
            throw APIClientError.invalidResponse
        }

        if (200..<300).contains(httpResponse.statusCode) {
            return try decoder.decode(T.self, from: data)
        }

        if
            let json = try? JSONSerialization.jsonObject(with: data) as? [String: Any],
            let message = json["error"] as? String
        {
            throw APIClientError.server(message)
        }

        throw APIClientError.server("请求失败：HTTP \(httpResponse.statusCode)")
    }
}
