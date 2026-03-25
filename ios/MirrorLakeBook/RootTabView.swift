import SwiftUI

struct RootTabView: View {
    @EnvironmentObject private var store: FortuneStore

    var body: some View {
        TabView {
            NavigationStack {
                GoodCalendarView()
            }
            .tabItem {
                Label("吉历", systemImage: "calendar")
            }

            NavigationStack {
                MarketBoardView()
            }
            .tabItem {
                Label("时势", systemImage: "chart.xyaxis.line")
            }

            NavigationStack {
                BirthChartView()
            }
            .tabItem {
                Label("命格", systemImage: "square.grid.2x2")
            }

            NavigationStack {
                ProfileView()
            }
            .tabItem {
                Label("我的", systemImage: "person.crop.circle")
            }
        }
        .tint(store.currentSkin.primary)
    }
}
