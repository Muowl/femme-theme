#!/usr/bin/env bash
printf '\n  normal  '; for i in 0 1 2 3 4 5 6 7; do printf "\e[4${i}m    \e[0m "; done
printf '\n  bright  '; for i in 0 1 2 3 4 5 6 7; do printf "\e[10${i}m    \e[0m "; done
printf '\n\n  \e[32m✓ build\e[0m  \e[33m⚠ 1 warning\e[0m  \e[31m✗ 0 errors\e[0m  \e[34mℹ info\e[0m  \e[35m femme\e[0m  \e[36m→ preview\e[0m\n'
printf '  \e[90mbrightBlack (suggestions)\e[0m  \e[1mbold\e[0m  \e[37mwhite\e[0m  \e[97mbrightWhite\e[0m  \e[91mbrightRed\e[0m  \e[92mbrightGreen\e[0m  \e[95mbrightMagenta\e[0m\n\n'
git -c color.ui=always log --oneline --graph --decorate -3
git -c color.status=always status -s
ls --color=always -F
