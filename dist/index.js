"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ttEl = exports.BasePage = void 0;
require("./commands");
var BasePage_1 = require("./pages/BasePage");
Object.defineProperty(exports, "BasePage", { enumerable: true, get: function () { return BasePage_1.BasePage; } });
var tt_el_1 = require("./commands/tt-el");
Object.defineProperty(exports, "ttEl", { enumerable: true, get: function () { return tt_el_1.ttEl; } });
