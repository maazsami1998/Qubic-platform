"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const authMiddleware_1 = require("../middlewares/authMiddleware");
const helpController_1 = require("../controllers/helpController");
const router = (0, express_1.Router)();
router.post("/", authMiddleware_1.authenticate, helpController_1.createHelp); // submit request
router.get("/", authMiddleware_1.authenticate, helpController_1.getHelpRequests); // admin get all
router.get("/my", authMiddleware_1.authenticate, helpController_1.getMyHelpRequests); // user get own
exports.default = router;
