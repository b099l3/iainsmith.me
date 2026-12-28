+++
title = "List Generator"
description = "A quick way for creating lists of dummy items"
[extra]
logo = "flutter.svg"
+++

{{<photo src={"/static/images/snippets/vscode-snippet-listgen.gif"} alt={"Demo fo the stlsnamed snippet"} animated={true} />}}

This will generate a list with `[0,1,2]`

```dart
final list = List<int>.generate(
  3,
  (int index) => index,
);
```

Also a snippet fo' VSCode:

Copy and paste it into your where ever you have your [snippets](https://code.visualstudio.com/docs/editing/userdefinedsnippets#_create-your-own-snippets)

```json
"list generator": {
  "prefix": [
    "listgen"
  ],
  "body": [
    "final ${1:list} = List<${2:int}>.generate(",
    "  ${3:3},",
    "  (int index) => ${4:index},",
    ");",
    ""
  ],
  "description": "Creates list with a generator for items"
},
```
