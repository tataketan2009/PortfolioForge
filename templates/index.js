import * as editorial001 from "./editorial-001";

export const templates = { "editorial-001": editorial001 };
export const getTemplate = (id = "editorial-001") => templates[id] || templates["editorial-001"];
