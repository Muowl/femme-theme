#include <iostream>
#include <string>
#include <vector>

namespace femme {

enum class Mood { Sober, Tipsy, Reflux };

template <typename T>
class Bar {
public:
    explicit Bar(std::string rival) : rival_(std::move(rival)) {}

    void pour(const T& shot) { shots_.push_back(shot); }

    [[nodiscard]] Mood mood() const noexcept {
        return shots_.size() >= 3 ? Mood::Tipsy : Mood::Sober;
    }

private:
    std::string rival_;
    std::vector<T> shots_{};
};

}  // namespace femme

int main() {
    auto bar = femme::Bar<int>{"you"};
    bar.pour(50);
    constexpr bool triple = true;
    std::cout << "Triple? " << std::boolalpha << triple << '\n';
    return bar.mood() == femme::Mood::Tipsy ? 0 : 1;
}
