import Foundation

struct ChinaRegionNode: Codable, Identifiable, Hashable {
    let code: String
    let name: String
    let children: [ChinaRegionNode]?

    var id: String { code }
}

struct ChinaRegionSelection {
    let province: ChinaRegionNode
    let city: ChinaRegionNode
    let district: ChinaRegionNode
}

enum ChinaRegionCatalog {
    static let shared = ChinaRegionCatalogLoader.load()
}

struct ChinaRegionCatalogLoader {
    static func load() -> [ChinaRegionNode] {
        guard
            let url = Bundle.main.url(forResource: "ChinaPCA", withExtension: "json"),
            let data = try? Data(contentsOf: url),
            let regions = try? JSONDecoder().decode([ChinaRegionNode].self, from: data),
            !regions.isEmpty
        else {
            return []
        }
        return regions
    }
}

extension ChinaRegionNode {
    var safeChildren: [ChinaRegionNode] { children ?? [] }
}

enum ChinaRegionLookup {
    static func cities(in provinceName: String) -> [ChinaRegionNode] {
        province(named: provinceName)?.safeChildren ?? []
    }

    static func districts(in provinceName: String, cityName: String) -> [ChinaRegionNode] {
        cities(in: provinceName).first(where: { $0.name == cityName })?.safeChildren ?? []
    }

    static func province(named name: String) -> ChinaRegionNode? {
        ChinaRegionCatalog.shared.first(where: { $0.name == name })
    }

    static func defaultSelection(
        provinceName: String?,
        cityName: String?,
        districtName: String?,
        fullText: String
    ) -> ChinaRegionSelection? {
        guard let firstProvince = ChinaRegionCatalog.shared.first else { return nil }

        let normalizedText = normalized(fullText)
        let province = province(named: provinceName ?? "")
            ?? ChinaRegionCatalog.shared.first(where: { normalizedText.contains(normalized($0.name)) })
            ?? firstProvince

        let provinceCities = province.safeChildren
        let firstCity = provinceCities.first ?? ChinaRegionNode(code: "", name: "", children: [])
        let city = provinceCities.first(where: { $0.name == cityName })
            ?? provinceCities.first(where: { normalizedText.contains(normalized($0.name)) })
            ?? firstCity

        let cityDistricts = city.safeChildren
        let firstDistrict = cityDistricts.first ?? ChinaRegionNode(code: "", name: "", children: [])
        let district = cityDistricts.first(where: { $0.name == districtName })
            ?? cityDistricts.first(where: { normalizedText.contains(normalized($0.name)) })
            ?? firstDistrict

        return ChinaRegionSelection(province: province, city: city, district: district)
    }

    static func displayName(province: String, city: String, district: String) -> String {
        let genericCities = ["市辖区", "县", "省直辖县级行政区划", "自治区直辖县级行政区划"]
        if genericCities.contains(city) {
            return province + district
        }
        return province + city + district
    }

    private static func normalized(_ text: String) -> String {
        text
            .replacingOccurrences(of: "特别行政区", with: "")
            .replacingOccurrences(of: "自治区", with: "")
            .replacingOccurrences(of: "自治州", with: "")
            .replacingOccurrences(of: "地区", with: "")
            .replacingOccurrences(of: "省", with: "")
            .replacingOccurrences(of: "市", with: "")
            .replacingOccurrences(of: "区", with: "")
            .replacingOccurrences(of: "县", with: "")
            .replacingOccurrences(of: "盟", with: "")
            .replacingOccurrences(of: " ", with: "")
    }
}
