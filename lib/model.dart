import 'dart:io';
import 'package:flutter/material.dart';

const categories = ['전자기기', '지갑·카드', '가방·파우치', '우산', '의류', '기타'];
const symbols = [
  Icons.headphones_outlined,
  Icons.wallet_outlined,
  Icons.work_outline,
  Icons.umbrella,
  Icons.checkroom,
  Icons.inventory_2_outlined,
];
const places = ['성결관 2층 학과 사무실', '학생회관 1층 보관대', '기념관 2층 학과 사무실'];
const hours = ['09:00~17:00', '10:00~18:00', '09:00~16:00'];
String two(int n) => n.toString().padLeft(2, '0');
String dateText(DateTime d) => '${d.year}. ${two(d.month)}. ${two(d.day)}.';

enum Stage {
  lost('찾는 중'),
  pending('입고 대기'),
  stored('보관 중'),
  review('심사 대기'),
  more('추가 증빙 요청'),
  approved('반환 승인'),
  done('반환 완료');

  const Stage(this.label);
  final String label;
}

class Item {
  Item(
    this.name,
    this.location,
    this.category,
    this.stage, {
    this.distance = 120,
    this.mine = false,
    this.storage = 0,
  });
  final String name, location;
  final int category, distance, storage;
  final bool mine;
  DateTime date = DateTime.now();
  Stage stage;
  bool get found => stage != Stage.lost;
  List<File> privatePhotos = [];
  File? photo, privatePhoto, proof;
  String description = '', claim = '', reason = '', lossPlace = '';
  DateTime? lostOn;
  bool get claimed => claim.isNotEmpty;
}

class Board extends ChangeNotifier {
  final items = [
    Item('검은색 무선 이어폰 케이스', '학술정보관 인근', 0, Stage.stored),
    Item('갈색 반지갑', '성결관 앞', 1, Stage.lost, distance: 340),
    Item('파란색 장우산', '학생회관 입구', 3, Stage.stored, distance: 630, storage: 1),
    Item('회색 노트북 파우치', '기념관 1층', 2, Stage.pending, storage: 1),
  ];
  final alertCategories = <int>{0, 1};
  int radius = 500;
  String center = '학술정보관';
  final inquiries = <String>[];
  final alerts = <String>[];
  int rejected = 0;
  DateTime? until;
  bool get blocked => rejected >= 6;
  bool get waiting => until?.isAfter(DateTime.now()) ?? false;
  void update() => notifyListeners();
  void add(Item item) {
    items.insert(0, item);
    if (item.stage != Stage.pending) notifyMatch(item);
    update();
  }

  void notifyMatch(Item item) {
    if (alertCategories.contains(item.category) &&
        item.location.contains(center)) {
      alerts.insert(0, '${item.name} · ${item.location}');
    }
  }

  void reject(Item item, String reason) {
    item.reason = reason;
    item.stage = Stage.stored;
    rejected++;
    if (rejected == 3) until = DateTime.now().add(const Duration(minutes: 10));
    update();
  }
}
