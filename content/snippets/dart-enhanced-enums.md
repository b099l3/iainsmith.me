+++
title = "Dart Enhanced Enum"
description = "Dart Enhanced Enum snippet"
[extra]
logo = "dart.svg"
+++

```dart
enum RPS {
  rock('A'),
  paper('B'),
  scissors('C');

  const RPS(this.op);
  final String op;
}
```
