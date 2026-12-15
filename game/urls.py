from django.urls import path

from . import views

urlpatterns = [
    path("", views.menu, name="menu"),
    path("panduan/", views.panduan, name="panduan"),
    path("aturan/", views.aturan, name="aturan"),
    path("anggota/", views.anggota, name="anggota"),
    path("main/", views.main, name="main"),
    path("main/tahap-1/", views.tahap_1, name="tahap_1"),
    path("main/tahap-2/", views.tahap_2, name="tahap_2"),
    path("main/reset/", views.main_lagi, name="main_lagi"),
]
