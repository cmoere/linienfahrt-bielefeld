#!/bin/sh
# Baut und prüft den Rechenkern ohne Unreal
cd "$(dirname "$0")" && g++ -std=c++17 -O2 -Wall -Wextra -Werror kern_test.cpp ../Source/Linienfahrt/Kern/*.cpp -o /tmp/lb_kern && /tmp/lb_kern ..
