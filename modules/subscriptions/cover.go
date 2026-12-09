package subscriptions

import (
	"math"
	"math/bits"
	"sort"
)

// ExactUpTo is the most candidate services a month's cover is searched for exactly; above it, greedily
const ExactUpTo = 12

// priceEpsilon is how close two costs are to count as the same
const priceEpsilon = 0.005

// Cover is the cheapest set of services (indices into prices) that covers every title, given each title's services
// (each title on at least one). It is exact over every subset when ExactUpTo or fewer services are candidates, and
// otherwise greedy, each time taking the service with the lowest price per newly covered title. Ties go to fewer
// services, then to the services earlier in the table. The result is in table order.
func Cover(titles [][]int, prices []float64) []int {
	var candidates []int
	seen := map[int]bool{}
	for _, services := range titles {
		for _, s := range services {
			if !seen[s] {
				seen[s] = true
				candidates = append(candidates, s)
			}
		}
	}
	sort.Ints(candidates)
	if len(candidates) == 0 {
		return []int{}
	}
	if len(candidates) <= ExactUpTo {
		return exactCover(titles, prices, candidates)
	}
	return greedyCover(titles, prices, candidates)
}

// exactCover tries every subset of the candidates (as bits, bit i for candidates[i])
func exactCover(titles [][]int, prices []float64, candidates []int) []int {
	bit := map[int]uint{}
	for i, s := range candidates {
		bit[s] = uint(i)
	}
	// Each title as the services it needs one of; titles needing the same are one, and one whose services include
	// all of another's is covered whenever that one is
	seenMask := map[uint32]bool{}
	var masks []uint32
	for _, services := range titles {
		var mask uint32
		for _, s := range services {
			mask |= 1 << bit[s]
		}
		if mask != 0 && !seenMask[mask] {
			seenMask[mask] = true
			masks = append(masks, mask)
		}
	}
	needs := make([]uint32, 0, len(masks))
	for _, mask := range masks {
		implied := false
		for _, other := range masks {
			if other != mask && other&mask == other {
				implied = true
				break
			}
		}
		if !implied {
			needs = append(needs, mask)
		}
	}
	best, bestCost, bestCount := uint32(0), math.Inf(1), 0
	for set := uint32(1); set < 1<<len(candidates); set++ {
		covers := true
		for _, need := range needs {
			if need&set == 0 {
				covers = false
				break
			}
		}
		if !covers {
			continue
		}
		cost := 0.0
		for i := range candidates {
			if set&(1<<uint(i)) != 0 {
				cost += prices[candidates[i]]
			}
		}
		count := bits.OnesCount32(set)
		switch {
		case cost < bestCost-priceEpsilon:
		case cost > bestCost+priceEpsilon:
			continue
		case count < bestCount:
		case count > bestCount:
			continue
		case earlier(set, best):
		default:
			continue
		}
		best, bestCost, bestCount = set, cost, count
	}
	out := []int{}
	for i, s := range candidates {
		if best&(1<<uint(i)) != 0 {
			out = append(out, s)
		}
	}
	return out
}

// earlier reports whether set a's services come earlier in the table than b's: the first service in one and not
// the other decides
func earlier(a, b uint32) bool {
	diff := a ^ b
	if diff == 0 {
		return false
	}
	lowest := diff & -diff
	return a&lowest != 0
}

// greedyCover takes services by the lowest price per newly covered title until every title is covered, then drops
// any service the others have made unneeded (the dearest first).
func greedyCover(titles [][]int, prices []float64, candidates []int) []int {
	covered := make([]bool, len(titles))
	left := 0
	for _, services := range titles {
		if len(services) > 0 {
			left++
		}
	}
	chosen := map[int]bool{}
	for left > 0 {
		pick, pickRate, pickNew := -1, math.Inf(1), 0
		for _, s := range candidates {
			if chosen[s] {
				continue
			}
			fresh := 0
			for t, services := range titles {
				if !covered[t] && contains(services, s) {
					fresh++
				}
			}
			if fresh == 0 {
				continue
			}
			rate := prices[s] / float64(fresh)
			if rate < pickRate-1e-9 || (math.Abs(rate-pickRate) <= 1e-9 && fresh > pickNew) {
				pick, pickRate, pickNew = s, rate, fresh
			}
		}
		if pick < 0 {
			break
		}
		chosen[pick] = true
		for t, services := range titles {
			if !covered[t] && contains(services, pick) {
				covered[t] = true
				left--
			}
		}
	}
	// Drop services the rest cover for, the dearest first
	order := make([]int, 0, len(chosen))
	for s := range chosen {
		order = append(order, s)
	}
	sort.Slice(order, func(i, j int) bool {
		if prices[order[i]] != prices[order[j]] {
			return prices[order[i]] > prices[order[j]]
		}
		return order[i] > order[j]
	})
	for _, s := range order {
		delete(chosen, s)
		if !coversAll(titles, chosen) {
			chosen[s] = true
		}
	}
	out := make([]int, 0, len(chosen))
	for s := range chosen {
		out = append(out, s)
	}
	sort.Ints(out)
	return out
}

func contains(list []int, x int) bool {
	for _, v := range list {
		if v == x {
			return true
		}
	}
	return false
}

func coversAll(titles [][]int, chosen map[int]bool) bool {
	for _, services := range titles {
		if len(services) == 0 {
			continue
		}
		ok := false
		for _, s := range services {
			if chosen[s] {
				ok = true
				break
			}
		}
		if !ok {
			return false
		}
	}
	return true
}
