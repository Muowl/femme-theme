package main

import (
	"errors"
	"fmt"
	"strings"
)

const MaxShots = 3

type Mood int

const (
	Sober Mood = iota
	Tipsy
	Reflux
)

// Shot is a drink served by Femme.
type Shot struct {
	Volume int    `json:"volume"`
	Label  string `json:"label,omitempty"`
}

var ErrReflux = errors.New("reflux")

func (m Mood) String() string {
	return [...]string{"sober", "tipsy", "reflux"}[m]
}

func pour(rival string, n int) ([]Shot, error) {
	if strings.HasPrefix(rival, "hic") {
		return nil, ErrReflux
	}
	shots := make([]Shot, 0, n)
	for i := range n {
		shots = append(shots, Shot{Volume: 50 * (i + 1)})
	}
	return shots, nil
}

func main() {
	shots, err := pour("you", MaxShots)
	if err != nil {
		panic(err)
	}
	fmt.Printf("%d shots, mood: %v\n", len(shots), Tipsy)
}
