#!/usr/bin/env python3
"""Validate the editable two-pigment SVG contract using only the standard library."""
import argparse
import re
import sys
import xml.etree.ElementTree as ET
from pathlib import Path

PAINT = re.compile(r"var\(\s*--illustration-(ink|accent|surface)(?:\s*,\s*#[0-9a-fA-F]{3}(?:[0-9a-fA-F]{3})?)?\s*\)")
SHAPES = {"path", "rect", "circle", "ellipse", "line", "polyline", "polygon"}
EXCLUDED = {"image", "foreignObject", "script", "style", "filter", "linearGradient", "radialGradient", "mask", "pattern"}


def validate(file):
    errors, roles = [], set()
    try:
        root = ET.parse(file).getroot()
    except (ET.ParseError, OSError) as error:
        return [str(error)]
    if root.tag.split("}")[-1] != "svg":
        errors.append("The document root must be SVG.")
    try:
        box = [float(value) for value in re.split(r"[ ,]+", root.attrib["viewBox"].strip())]
        if len(box) != 4 or not all(abs(value) < float("inf") for value in box) or box[2] <= 0 or box[3] <= 0:
            raise ValueError()
    except (KeyError, ValueError):
        errors.append("Provide a finite viewBox with positive width and height.")
    ids = [node.attrib["id"] for node in root.iter() if "id" in node.attrib]
    if len(ids) != len(set(ids)):
        errors.append("SVG IDs must be unique within the document.")
    parents = {child: parent for parent in root.iter() for child in parent}
    def backdrop_gradient(node):
        return node is not None and node.tag.split("}")[-1] == "radialGradient" and "data-scene-backdrop-gradient" in node.attrib
    gradients = {node.attrib.get("id"): node for node in root.iter() if backdrop_gradient(node)}
    shapes = 0
    uses_current_color = False
    for node in root.iter():
        tag = node.tag.split("}")[-1]
        if tag in EXCLUDED and not backdrop_gradient(node):
            errors.append(f"Unsupported {tag}: use editable geometry and flat paint roles, or explicitly extend validation for justified compositing.")
        if tag in SHAPES:
            shapes += 1
        if tag == "path" and not node.attrib.get("d", "").strip():
            errors.append("A path has no geometry.")
        if re.search(r"(?<![A-Za-z])(?:NaN|Infinity)(?![A-Za-z])", " ".join(node.attrib.values())):
            errors.append(f"{tag} contains non-finite geometry.")
        declarations = dict(node.attrib)
        for declaration in node.attrib.get("style", "").split(";"):
            if ":" in declaration:
                name, value = declaration.split(":", 1)
                declarations[name.strip()] = value.strip()
        for name in ("fill", "stroke", "color", "stop-color", "flood-color"):
            if name not in declarations:
                continue
            value = declarations[name].strip()
            if value in {"none", "inherit"}:
                continue
            if value == "currentColor":
                uses_current_color = True
                roles.add("ink")
                continue
            if name == "fill" and "data-scene-backdrop" in node.attrib:
                target = re.fullmatch(r"url\(#([^\)]+)\)", value)
                if target and target.group(1) in gradients:
                    continue
            match = PAINT.fullmatch(value)
            if not match:
                errors.append(f"{tag} {name}={value!r} must use currentColor or an illustration paint variable.")
            else:
                roles.add(match.group(1))
                if name == "stroke" and match.group(1) == "accent":
                    errors.append("Accent is fill-only; outlines and strokes must not use the accent role.")
                if name == "color" and match.group(1) != "ink":
                    errors.append("Bind currentColor to ink, not to an accent or surface role.")
        if "stop-opacity" in declarations:
            try:
                opacity = float(declarations["stop-opacity"])
                valid = tag == "stop" and backdrop_gradient(parents.get(node)) and 0 <= opacity <= .12
            except ValueError:
                valid = False
            if not valid:
                errors.append("Only backdrop gradient stops may use opacity, up to 12%.")
        for name in ("opacity", "fill-opacity", "stroke-opacity"):
            if name in declarations and declarations[name] != "1":
                errors.append(f"{name} adds a tint/transparent paint; use the two pigment roles and explicit unpainted areas.")
        for name, value in node.attrib.items():
            if name.lower().startswith("on"):
                errors.append("Illustration SVG must not contain event-handler code.")
            if name.split("}")[-1] == "href" and not value.startswith("#"):
                errors.append("SVG references must be internal, without linked raster artwork.")
            elif name.split("}")[-1] == "href" and value[1:] not in ids:
                errors.append(f"Missing internal reference {value[1:]!r}.")
            if name in {"aria-labelledby", "aria-describedby"}:
                for target in value.split():
                    if target not in ids:
                        errors.append(f"Missing accessible reference {target!r}.")
            for target in re.findall(r"url\(#([^\)]+)\)", value):
                if target not in ids:
                    errors.append(f"Missing internal reference {target!r}.")
    if not shapes:
        errors.append("No editable drawing geometry found.")
    root_color = root.attrib.get("color", "")
    for declaration in root.attrib.get("style", "").split(";"):
        if ":" in declaration:
            name, value = declaration.split(":", 1)
            if name.strip() == "color":
                root_color = value.strip()
    if uses_current_color and not re.fullmatch(r"var\(\s*--illustration-ink(?:\s*,\s*#[0-9a-fA-F]{3}(?:[0-9a-fA-F]{3})?)?\s*\)", root_color):
        errors.append("Bind root color to --illustration-ink when using currentColor.")
    if not {"ink", "accent"} <= roles:
        errors.append("The scene must expose both ink and accent roles.")
    if root.attrib.get("aria-hidden") != "true" and not any(node.tag.split("}")[-1] == "title" for node in root):
        errors.append("Non-decorative SVG requires a title.")
    return errors


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("svg", type=Path)
    args = parser.parse_args()
    errors = validate(args.svg)
    if errors:
        print("SVG contract failed:")
        for error in dict.fromkeys(errors):
            print("-", error)
        return 1
    print(f"Passed editable geometry, palette roles, and SVG references: {args.svg}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
