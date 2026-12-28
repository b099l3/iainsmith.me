+++
title = "Constructor syntax"
description = "Class with super, parameter setting and constructor method"
[extra]
logo = "flutter.svg"
+++

``` dart,linenos
class MyClass extends StatelessWidget {
  late final int c;

  MyClass(int cParam, {Key? key}) : c = cParam, super(key: key) {
      // Do stuff for constructor here
      print(c);
  }

  @override
  Widget build(BuildContext context) {
    return Container();
  }
}
```
