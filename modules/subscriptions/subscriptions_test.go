package subscriptions

import (
	"reflect"
	"testing"
	"time"
)

func TestCoverExact(t *testing.T) {
	prices := []float64{20, 15, 10, 30}
	cases := []struct {
		name   string
		titles [][]int
		want   []int
	}{
		{"one title, cheapest service", [][]int{{0, 1}}, []int{1}},
		// A title on several services counts once: 2 covers the second and third, 0 the first
		{"overlaps", [][]int{{0}, {0, 2}, {2}}, []int{0, 2}},
		// One dear service covering everything beats two cheap ones only when it is cheaper
		{"one service against two", [][]int{{1, 3}, {2, 3}}, []int{1, 2}},
		{"none", [][]int{}, []int{}},
	}
	for _, c := range cases {
		if got := Cover(c.titles, prices); !reflect.DeepEqual(got, c.want) {
			t.Errorf("%s: got %v, want %v", c.name, got, c.want)
		}
	}
	// 3 covers both for 25; 1 and 2 cover both for 25 too: the tie goes to fewer services
	if got := Cover([][]int{{1, 3}, {2, 3}}, []float64{0, 12.5, 12.5, 25}); !reflect.DeepEqual(got, []int{3}) {
		t.Errorf("tie on cost: got %v, want [3]", got)
	}
	// The same cost and count: the service earlier in the table
	if got := Cover([][]int{{4, 2}}, []float64{0, 0, 10, 0, 10}); !reflect.DeepEqual(got, []int{2}) {
		t.Errorf("tie on cost and count: got %v, want [2]", got)
	}
}

func TestCoverGreedy(t *testing.T) {
	// More candidates than ExactUpTo: each title on its own service, plus one service with them all that is dearer
	// than any one but cheaper than all of them
	n := ExactUpTo + 3
	prices := make([]float64, n+1)
	var titles [][]int
	for i := 0; i < n; i++ {
		prices[i] = 10
		titles = append(titles, []int{i, n})
	}
	prices[n] = 50
	if got := Cover(titles, prices); !reflect.DeepEqual(got, []int{n}) {
		t.Errorf("greedy: got %v, want [%d]", got, n)
	}
	// Greedy, then dropping a service the others cover for
	prices[n] = 1000
	got := Cover(titles, prices)
	if len(got) != n || contains(got, n) {
		t.Errorf("greedy without the dear one: got %v", got)
	}
}

func TestParent(t *testing.T) {
	cases := map[string]string{
		"Paramount+ Amazon Channel":       "Paramount+",
		"Paramount Plus Apple TV channel": "Paramount Plus",
		"Netflix Standard with Ads":       "Netflix",
		"Paramount Plus Basic with Ads":   "Paramount Plus",
		"Paramount Plus Premium":          "Paramount Plus",
		"Netflix Kids":                    "Netflix",
		"Stan":                            "Stan",
	}
	for in, want := range cases {
		if got, _ := Parent(in); got != want {
			t.Errorf("Parent(%q) = %q, want %q", in, got, want)
		}
	}
}

func TestResolver(t *testing.T) {
	table := Table{Region: "AU", Services: []Service{
		{Name: "Netflix", Monthly: 20, Providers: []int{8}},
		{Name: "Paramount+", Monthly: 13, Providers: []int{531}},
		{Name: "Binge", Monthly: 19, Providers: []int{385}},
	}, Free: []int{135}}
	r := NewResolver(table)
	cases := []struct {
		p    Provider
		want int
		free bool
	}{
		{Provider{8, "Netflix"}, 0, false},
		{Provider{582, "Paramount+ Amazon Channel"}, 1, false},        // by its parent's name
		{Provider{9999, "Paramount Plus Apple TV channel"}, 1, false}, // "Plus" is "+"
		{Provider{1796, "Netflix Standard with Ads"}, 0, false},
		{Provider{2804, "Binge Amazon Channel"}, 2, false},
		{Provider{135, "ABC iview"}, -1, true},
		{Provider{1899, "HBO Max"}, -1, false},
	}
	for _, c := range cases {
		got, free := r.Service(c.p)
		if got != c.want || free != c.free {
			t.Errorf("Service(%v) = %d, %v; want %d, %v", c.p, got, free, c.want, c.free)
		}
	}
	unpriced := r.UnpricedProviders([][]Provider{
		{{1899, "HBO Max"}, {1825, "HBO Max Amazon Channel"}, {8, "Netflix"}},
		{{1899, "HBO Max"}, {135, "ABC iview"}},
		{{99, "Shudder"}},
	})
	want := []Unpriced{{Name: "HBO Max", IDs: []int{1825, 1899}, Titles: 2}, {Name: "Shudder", IDs: []int{99}, Titles: 1}}
	if !reflect.DeepEqual(unpriced, want) {
		t.Errorf("unpriced: got %+v, want %+v", unpriced, want)
	}
}

func TestDefaultPricesValid(t *testing.T) {
	prices := DefaultPrices()
	table, ok := prices.For("au")
	if !ok || table.Region != "AU" || len(table.Services) < 10 {
		t.Fatalf("AU table: %v %+v", ok, table)
	}
	if err := table.Validate(); err != nil {
		t.Fatalf("the built-in AU table is not valid: %v", err)
	}
	if _, ok := (Prices{}).For("NZ"); ok {
		t.Error("NZ has no table but For found one")
	}
	bad := table
	bad.Services = append([]Service{}, table.Services...)
	bad.Services = append(bad.Services, Service{Name: "Again", Monthly: 5, Providers: []int{8}})
	if bad.Validate() == nil {
		t.Error("a provider under two services passed")
	}
	bad.Services = append([]Service{}, table.Services...)
	bad.Services = append(bad.Services, Service{Name: "Disney Plus", Monthly: 5, Providers: []int{99999}})
	if bad.Validate() == nil {
		t.Error("\"Disney Plus\" beside \"Disney+\" passed")
	}
	bad.Services = nil
	if bad.Validate() == nil {
		t.Error("a table with no services passed")
	}
}

func TestComputeMonths(t *testing.T) {
	sydney, err := time.LoadLocation("Australia/Sydney")
	if err != nil {
		t.Skip("no time zone data")
	}
	table := Table{Currency: "$", Services: []Service{
		{Name: "Netflix", Monthly: 20},
		{Name: "Stan", Monthly: 15},
		{Name: "Disney+", Monthly: 10},
	}}
	at := func(s string) int64 {
		tm, err := time.ParseInLocation("2006-01-02 15:04", s, sydney)
		if err != nil {
			t.Fatal(err)
		}
		return tm.Unix()
	}
	services := map[int][]int{0: {0}, 1: {0, 1}, 2: {2}, 3: {}}
	lookup := func(title int) ([]int, Status) {
		if s, ok := services[title]; ok {
			return s, Known
		}
		return nil, Unknown
	}
	plays := []Play{
		{0, at("2026-01-31 23:30"), 60},
		{1, at("2026-02-01 00:30"), 45}, // 1 February in Sydney, still 31 January in UTC; a show counts in each month
		{1, at("2026-03-10 20:00"), 45},
		{2, at("2026-03-11 20:00"), 120},
		{3, at("2026-03-12 20:00"), 90}, // on no service
		{4, at("2026-03-13 20:00"), 90}, // not looked up yet
		{2, at("2026-04-01 20:00"), 2},  // too short to count
	}
	f := Compute(plays, lookup, table, sydney)
	wantMonths := []Month{
		{Month: "2026-01", Cost: 20, Services: []string{"Netflix"}, Titles: 1},
		{Month: "2026-02", Cost: 15, Services: []string{"Stan"}, Titles: 1},
		{Month: "2026-03", Cost: 25, Services: []string{"Stan", "Disney+"}, Titles: 2},
	}
	if !reflect.DeepEqual(f.Months, wantMonths) {
		t.Errorf("months: got %+v, want %+v", f.Months, wantMonths)
	}
	if f.Total != 60 || f.Titles != 5 || f.Covered != 3 || f.Uncovered != 1 || f.Unknown != 1 || !f.Ready {
		t.Errorf("figure: %+v", f)
	}
	wantServices := []ServiceMonths{{"Stan", 2, 15, 30}, {"Netflix", 1, 20, 20}, {"Disney+", 1, 10, 10}}
	if !reflect.DeepEqual(f.Services, wantServices) {
		t.Errorf("services: got %+v, want %+v", f.Services, wantServices)
	}
	// In UTC the second play falls in January, with the first: Netflix covers both
	f = Compute(plays, lookup, table, time.UTC)
	if len(f.Months) != 2 || f.Months[0].Month != "2026-01" || f.Months[0].Cost != 20 || f.Months[0].Titles != 2 || f.Total != 45 {
		t.Errorf("UTC months: %+v", f.Months)
	}
	// Too few titles known: not ready
	delete(services, 0)
	delete(services, 1)
	if f := Compute(plays, lookup, table, sydney); f.Ready {
		t.Errorf("ready with 3 of 5 titles unknown: %+v", f)
	}
}
