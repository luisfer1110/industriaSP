class AppNotification {
  final String? title;
  final String? body;
  final Map<String, dynamic> data;
  final DateTime time;

  AppNotification({this.title, this.body, this.data = const {}, DateTime? time})
      : time = time ?? DateTime.now();
}